const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');

const authenticateToken = async (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        const employee = await Employee.findOne({ empId: decoded.empId });
        
        if (!employee) {
            return res.status(401).json({ message: 'Invalid token' });
        }
        
        req.employee = employee;
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Invalid or expired token' });
    }
};

module.exports = authenticateToken;
