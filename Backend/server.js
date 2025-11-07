const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { validateEmail } = require('./emailValidator');
const { sendVerificationEmail } = require('./mailer');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));

// Name validation helper
function validateName(name, fieldName) {
    if (!name || name.trim() === '') {
        return `${fieldName} is required`;
    }
    
    if (!/^[a-zA-Z]+$/.test(name.trim())) {
        return 'Only letters allowed';
    }
    
    return null;
}

// Main verification endpoint
app.post('/verify', async (req, res) => {
    try {
        const { firstName, lastName, email } = req.body;
        
        let errors = [];
        let fieldErrors = {};
        
        // Validate names
        const firstNameError = validateName(firstName, 'First name');
        const lastNameError = validateName(lastName, 'Last name');
        
        if (firstNameError) {
            fieldErrors.firstName = firstNameError;
            errors.push(`First name: ${firstNameError}`);
        }
        
        if (lastNameError) {
            fieldErrors.lastName = lastNameError;
            errors.push(`Last name: ${lastNameError}`);
        }
        
        // If names are invalid, return early
        if (errors.length > 0) {
            return res.json({
                valid: false,
                errors: errors,
                fieldErrors: fieldErrors
            });
        }
        
        // Validate email using CFG parser
        const emailResult = validateEmail(email);
        
        if (!emailResult.valid) {
            return res.json({
                valid: false,
                errors: emailResult.errors,
                fieldErrors: {
                    email: emailResult.errors
                }
            });
        }
        
        // Email is valid, try to send verification email
        try {
            await sendVerificationEmail(email);
            
            return res.json({
                valid: true,
                errors: [],
                mailSent: true,
                message: 'Verification email sent successfully!'
            });
        } catch (mailError) {
            console.error('Mail sending failed:', mailError);
            
            return res.json({
                valid: true,
                errors: [],
                mailSent: false,
                message: 'Email validation passed but failed to send verification email. Please check server configuration.'
            });
        }
        
    } catch (error) {
        console.error('Server error:', error);
        
        res.status(500).json({
            valid: false,
            errors: ['Internal server error occurred'],
            message: 'Server encountered an error processing your request'
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        valid: false,
        errors: ['Internal server error'],
        message: 'An unexpected error occurred'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Email Validator backend server running on port ${PORT}`);
    console.log(`CORS enabled for: http://localhost:3000`);
    
    // Check environment variables
    if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
        console.warn('WARNING: Gmail credentials not found in .env file');
        console.warn('Email sending will fail. Please check GMAIL_USER and GMAIL_PASS in .env');
    }
});

module.exports = app;
