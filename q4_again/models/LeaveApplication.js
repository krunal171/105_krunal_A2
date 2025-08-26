const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
    empId: { type: String, required: true, ref: 'Employee' },
    employeeName: { type: String, required: true },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    appliedDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('LeaveApplication', leaveSchema);
