const bcrypt = require('bcryptjs');
const Employee = require('../models/Employee');
const Admin = require('../models/Admin');
const { sendEmployeeCredentials } = require('../config/email');

// Generate random password
const generatePassword = () => {
    return Math.random().toString(36).slice(-8);
};

const adminController = {
    // Login page
    getLogin: (req, res) => {
        res.render('admin/login', { error: null });
    },
    
    // Login POST
    postLogin: async (req, res) => {
        try {
            const { username, password } = req.body;
            const admin = await Admin.findOne({ username });
            
            if (!admin || !await bcrypt.compare(password, admin.password)) {
                return res.render('admin/login', { error: 'Invalid credentials' });
            }
            
            req.session.admin = admin;
            res.redirect('/admin/dashboard');
        } catch (error) {
            res.render('admin/login', { error: 'Login failed' });
        }
    },
    
    // Dashboard
    getDashboard: async (req, res) => {
        try {
            const totalEmployees = await Employee.countDocuments();
            const employees = await Employee.find().limit(5);
            res.render('admin/dashboard', { totalEmployees, employees });
        } catch (error) {
            res.render('admin/dashboard', { totalEmployees: 0, employees: [] });
        }
    },
    
    // Employees list
    getEmployees: async (req, res) => {
        try {
            const employees = await Employee.find();
            res.render('admin/employees', { employees });
        } catch (error) {
            res.render('admin/employees', { employees: [] });
        }
    },
    
    // Add employee form
    getAddEmployee: (req, res) => {
        res.render('admin/add-employee', { error: null, success: null });
    },
    
    // Create employee
    createEmployee: async (req, res) => {
        try {
            const { name, email, phone, department, position, baseSalary, allowances, deductions } = req.body;
            
            const empId = await Employee.generateEmpId();
            const password = generatePassword();
            
            const employee = new Employee({
                empId,
                name,
                email,
                password,
                phone,
                department,
                position,
                baseSalary: parseFloat(baseSalary),
                allowances: parseFloat(allowances) || 0,
                deductions: parseFloat(deductions) || 0
            });
            
            await employee.save();
            
            // Send email with credentials
            await sendEmployeeCredentials(email, empId, password, name);
            
            res.render('admin/add-employee', { 
                error: null, 
                success: 'Employee created successfully and credentials sent via email' 
            });
        } catch (error) {
            res.render('admin/add-employee', { 
                error: 'Failed to create employee: ' + error.message, 
                success: null 
            });
        }
    },
    
    // Update employee
    updateEmployee: async (req, res) => {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            // Calculate total salary if salary components are updated
            if (updateData.baseSalary || updateData.allowances || updateData.deductions) {
                const employee = await Employee.findById(id);
                updateData.totalSalary = 
                    (parseFloat(updateData.baseSalary) || employee.baseSalary) +
                    (parseFloat(updateData.allowances) || employee.allowances) -
                    (parseFloat(updateData.deductions) || employee.deductions);
            }
            
            await Employee.findByIdAndUpdate(id, updateData);
            res.json({ success: true, message: 'Employee updated successfully' });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    },
    
    // Delete employee
    deleteEmployee: async (req, res) => {
        try {
            await Employee.findByIdAndDelete(req.params.id);
            res.json({ success: true, message: 'Employee deleted successfully' });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    },
    
    // Logout
    logout: (req, res) => {
        req.session.destroy();
        res.redirect('/admin/login');
    }
};

module.exports = adminController;
