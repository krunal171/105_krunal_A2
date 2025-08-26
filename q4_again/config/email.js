// const nodemailer = require('nodemailer');

// const transporter = nodemailer.createTransporter({
//     service: 'gmail', // or your email service
//     auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS
//     }
// });

// const sendEmployeeCredentials = async (email, empId, password, name) => {
//     const mailOptions = {
//         from: process.env.EMAIL_USER,
//         to: email,
//         subject: 'Welcome to ERP System - Login Credentials',
//         html: `
//             <h2>Welcome to ERP System</h2>
//             <p>Dear ${name},</p>
//             <p>Your employee account has been created successfully.</p>
//             <p><strong>Login Credentials:</strong></p>
//             <p>Employee ID: ${empId}</p>
//             <p>Password: ${password}</p>
//             <p>Please login and change your password.</p>
//             <p>Login URL: http://localhost:3000/employee/login</p>
//         `
//     };
    
//     await transporter.sendMail(mailOptions);
// };

// module.exports = { sendEmployeeCredentials };




const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({  // Fixed: createTransport instead of createTransporter
    service: 'gmail', // or your email service
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmployeeCredentials = async (email, empId, password, name) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Welcome to ERP System - Login Credentials',
        html: `
            <h2>Welcome to ERP System</h2>
            <p>Dear ${name},</p>
            <p>Your employee account has been created successfully.</p>
            <p><strong>Login Credentials:</strong></p>
            <p>Employee ID: ${empId}</p>
            <p>Password: ${password}</p>
            <p>Please login and change your password.</p>
            <p>Login URL: http://localhost:3000/employee/login</p>
        `
    };
    
    try {
        await transporter.sendMail(mailOptions);
        console.log('Email sent successfully to:', email);
    } catch (error) {
        console.error('Email sending failed:', error);
        throw error;
    }
};

module.exports = { sendEmployeeCredentials };
