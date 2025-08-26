const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const adminAuth = require('../middleware/adminAuth');

// Login routes
router.get('/login', adminController.getLogin);
router.post('/login', adminController.postLogin);

// Protected routes
router.use(adminAuth);
router.get('/dashboard', adminController.getDashboard);
router.get('/employees', adminController.getEmployees);
router.get('/add-employee', adminController.getAddEmployee);
router.post('/employees', adminController.createEmployee);
router.put('/employees/:id', adminController.updateEmployee);
router.delete('/employees/:id', adminController.deleteEmployee);
router.get('/logout', adminController.logout);

module.exports = router;
