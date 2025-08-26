const mongoose = require('mongoose');
require('dotenv').config();

// Import your Admin model
const Admin = require('../models/Admin');

// Connect to database
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/erp_system');

async function addOneAdmin() {
    try {
        const adminData = {
            username: 'admin',
            password: 'admin123', // Will be hashed automatically by your model
            email: 'admin@company.com'
        };

        // Create and save admin
        const admin = new Admin(adminData);
        const result = await admin.save();
        
        console.log('✅ Admin added successfully!');
        console.log('Username:', result.username);
        console.log('Email:', result.email);
        console.log('Database ID:', result._id);
        console.log('\n🚀 You can now login with:');
        console.log('Username: admin');
        console.log('Password: admin123');

    } catch (error) {
        if (error.code === 11000) {
            console.log('❌ Admin already exists with this username or email!');
        } else {
            console.error('❌ Error adding admin:', error.message);
        }
    } finally {
        mongoose.connection.close();
        process.exit(0);
    }
}

addOneAdmin();
