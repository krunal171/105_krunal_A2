const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const authenticateToken = require('../middleware/auth');

// Public routes
router.post('/login', employeeController.login);

// Protected routes
router.use(authenticateToken);
router.get('/profile', employeeController.getProfile);
router.post('/leave', employeeController.applyLeave);
router.get('/leave', employeeController.getLeaveApplications);

module.exports = router;
