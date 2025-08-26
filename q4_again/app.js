const express = require('express');
const session = require('express-session');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');
const adminRoutes = require('./routes/admin');
const employeeRoutes = require('./routes/employee');

const app = express();

// Connect to database
connectDB();

// Middleware
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.use('/admin', adminRoutes);
app.use('/api/employee', employeeRoutes);

// Serve employee frontend - CORRECTED ROUTE
app.get('/employee/{*splat}', (req, res) => {
    const requestedFile = req.params.splat || 'login.html';
    res.sendFile(path.join(__dirname, 'views/employee', requestedFile));
});

// Serve specific employee pages (alternative approach)
app.get('/employee', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/employee', 'login.html'));
});

app.get('/employee/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/employee', 'login.html'));
});

app.get('/employee/profile', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/employee', 'profile.html'));
});

app.get('/employee/leave', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/employee', 'leave.html'));
});

// Root redirect
app.get('/', (req, res) => {
    res.redirect('/admin/login');
});

// 404 handler - CORRECTED ROUTE
app.use('/{*splat}', (req, res) => {
    res.status(404).send('Page not found');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
