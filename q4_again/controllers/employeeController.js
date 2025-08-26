const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const LeaveApplication = require('../models/LeaveApplication');

const employeeController = {
    // Login
    login: async (req, res) => {
        try {
            const { empId, password } = req.body;
            const employee = await Employee.findOne({ empId });
            
            if (!employee || !await bcrypt.compare(password, employee.password)) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            
            const token = jwt.sign(
                { empId: employee.empId, id: employee._id },
                process.env.JWT_SECRET || 'your-secret-key',
                { expiresIn: '24h' }
            );
            
            res.json({ 
                success: true, 
                token, 
                employee: {
                    empId: employee.empId,
                    name: employee.name,
                    email: employee.email
                }
            });
        } catch (error) {
            res.status(500).json({ message: 'Login failed', error: error.message });
        }
    },
    
    // Get profile
    getProfile: async (req, res) => {
        try {
            const employee = await Employee.findOne({ empId: req.employee.empId }).select('-password');
            res.json({ success: true, employee });
        } catch (error) {
            res.status(500).json({ message: 'Failed to fetch profile' });
        }
    },
    
    // Apply for leave
    applyLeave: async (req, res) => {
        try {
            const { fromDate, toDate, reason } = req.body;
            
            const leaveApplication = new LeaveApplication({
                empId: req.employee.empId,
                employeeName: req.employee.name,
                fromDate: new Date(fromDate),
                toDate: new Date(toDate),
                reason
            });
            
            await leaveApplication.save();
            res.json({ success: true, message: 'Leave application submitted successfully' });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    },
    
    // Get leave applications
    getLeaveApplications: async (req, res) => {
        try {
            const applications = await LeaveApplication.find({ empId: req.employee.empId });
            res.json({ success: true, applications });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Failed to fetch applications' });
        }
    }
};

module.exports = employeeController;
