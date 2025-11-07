// const nodemailer = require('nodemailer');
// require('dotenv').config();

// // Check for required environment variables
// if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
//     console.error('ERROR: Missing required environment variables GMAIL_USER and GMAIL_PASS');
//     console.error('Please create a .env file with these variables to enable email sending');
// }

// // Create Gmail transporter
// const createTransporter = () => {
//     if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
//         throw new Error('Gmail credentials not configured. Please set GMAIL_USER and GMAIL_PASS in .env file');
//     }
    
//     return nodemailer.createTransporter({
//         service: 'gmail',
//         auth: {
//             user: process.env.GMAIL_USER,
//             pass: process.env.GMAIL_PASS // This should be an App Password, not regular password
//         }
//     });
// };

// /**
//  * Send verification email to the specified address
//  * @param {string} to - Recipient email address
//  * @returns {Promise} - Resolves on success, rejects on failure
//  */
// const sendVerificationEmail = async (to) => {
//     try {
//         const transporter = createTransporter();
        
//         const mailOptions = {
//             from: 'amtpprotowebapp@gmail.com',
//             to: to,
//             subject: 'SMTP Verification Passed',
//             text: 'The email has passed the verification test and passed the SMTP PROPOSAL TEST. Congrats!',
//             html: `
//                 <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
//                     <h2 style="color: #28a745;">SMTP Verification Passed! ✅</h2>
//                     <p>Congratulations! Your email address has successfully passed our Context-Free Grammar based validation test.</p>
//                     <p><strong>The email has passed the verification test and passed the SMTP PROPOSAL TEST. Congrats!</strong></p>
//                     <hr style="margin: 20px 0; border: 1px solid #eee;">
//                     <p style="color: #666; font-size: 12px;">
//                         This email was sent from the Email Validator WebApp demonstrating formal language theory 
//                         through CFG-based SMTP compliance checking.
//                     </p>
//                 </div>
//             `
//         };
        
//         const info = await transporter.sendMail(mailOptions);
//         console.log('Verification email sent successfully:', info.messageId);
        
//         return {
//             success: true,
//             messageId: info.messageId,
//             recipient: to
//         };
        
//     } catch (error) {
//         console.error('Failed to send verification email:', error.message);
        
//         // Provide specific error messages for common issues
//         if (error.code === 'EAUTH') {
//             throw new Error('Gmail authentication failed. Please check your App Password in .env file');
//         } else if (error.code === 'ECONNECTION') {
//             throw new Error('Unable to connect to Gmail servers. Please check your internet connection');
//         } else {
//             throw new Error(`Email sending failed: ${error.message}`);
//         }
//     }
// };

// /**
//  * Test the email configuration
//  * @returns {Promise<boolean>} - True if configuration is valid
//  */
// const testEmailConfig = async () => {
//     try {
//         const transporter = createTransporter();
//         await transporter.verify();
//         console.log('Gmail configuration is valid');
//         return true;
//     } catch (error) {
//         console.error('Gmail configuration test failed:', error.message);
//         return false;
//     }
// };

// module.exports = {
//     sendVerificationEmail,
//     testEmailConfig
// };

const nodemailer = require('nodemailer');
require('dotenv').config();

// Create Gmail transporter using correct Nodemailer API method
const createTransporter = () => {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
        throw new Error('Gmail credentials not configured. Please set GMAIL_USER and GMAIL_PASS in .env file');
    }
    
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_PASS // Gmail App Password (not your regular password)
        }
    });
};

/**
 * Send verification email to the specified address
 * @param {string} to - Recipient email address
 * @returns {Promise} - Resolves on success, rejects on failure
 */
const sendVerificationEmail = async (to) => {
    try {
        const transporter = createTransporter();
        
        const mailOptions = {
            from: 'amtpprotowebapp@gmail.com',
            to: to,
            subject: 'SMTP Verification Passed',
            text: 'The email has passed the verification test and passed the SMTP PROPOSAL TEST. Congrats!',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #28a745;">SMTP Verification Passed! ✅</h2>
                    <p>Congratulations! Your email address has successfully passed our Context-Free Grammar based validation test.</p>
                    <p><strong>The email has passed the verification test and passed the SMTP PROPOSAL TEST. Congrats!</strong></p>
                    <hr style="margin: 20px 0; border: 1px solid #eee;">
                    <p style="color: #666; font-size: 12px;">
                        This email was sent from the Email Validator WebApp demonstrating formal language theory 
                        through CFG-based SMTP compliance checking.
                    </p>
                </div>
            `
        };
        
        const info = await transporter.sendMail(mailOptions);
        console.log('Verification email sent successfully:', info.messageId);
        
        return {
            success: true,
            messageId: info.messageId,
            recipient: to
        };
        
    } catch (error) {
        console.error('Failed to send verification email:', error.message);
        
        // Provide specific error messages for common issues
        if (error.code === 'EAUTH') {
            throw new Error('Gmail authentication failed. Please check your App Password in .env file');
        } else if (error.code === 'ECONNECTION') {
            throw new Error('Unable to connect to Gmail servers. Please check your internet connection');
        } else {
            throw new Error(`Email sending failed: ${error.message}`);
        }
    }
};

module.exports = {
    sendVerificationEmail
};
