const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const employeeSchema = new mongoose.Schema({
    empId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    department: { type: String, required: true },
    position: { type: String, required: true },
    baseSalary: { type: Number, required: true },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    totalSalary: { type: Number },
    joinDate: { type: Date, default: Date.now }
}, { timestamps: true });

employeeSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    
    // Calculate total salary
    this.totalSalary = this.baseSalary + this.allowances - this.deductions;
    next();
});

// Generate employee ID
employeeSchema.statics.generateEmpId = async function() {
    const lastEmployee = await this.findOne().sort({ empId: -1 });
    if (!lastEmployee) return 'EMP001';
    
    const lastId = parseInt(lastEmployee.empId.replace('EMP', ''));
    return `EMP${String(lastId + 1).padStart(3, '0')}`;
};

module.exports = mongoose.model('Employee', employeeSchema);
