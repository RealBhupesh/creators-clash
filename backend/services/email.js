const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

/**
 * Send email verification code
 */
const sendVerificationEmail = async (email, code) => {
    const msg = {
        to: email,
        from: process.env.FROM_EMAIL || 'noreply@collabclash.com',
        subject: 'Verify your CollabClash account',
        text: `Your verification code is: ${code}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #6366F1;">Welcome to CollabClash!</h2>
                <p>Thank you for signing up. Please use the following code to verify your email address:</p>
                <div style="background-color: #f8fafc; padding: 20px; text-align: center; margin: 20px 0;">
                    <h1 style="color: #6366F1; font-size: 32px; letter-spacing: 8px; margin: 0;">${code}</h1>
                </div>
                <p>This code will expire in 24 hours.</p>
                <p>If you didn't create an account, you can safely ignore this email.</p>
                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                <p style="color: #64748b; font-size: 12px;">
                    CollabClash - Find your perfect collaborator
                </p>
            </div>
        `
    };

    try {
        await sgMail.send(msg);
        console.log('Verification email sent to:', email);
        return true;
    } catch (error) {
        console.error('Error sending verification email:', error);
        if (error.response) {
            console.error(error.response.body);
        }
        return false;
    }
};

/**
 * Send password reset email
 */
const sendPasswordResetEmail = async (email, token) => {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    const msg = {
        to: email,
        from: process.env.FROM_EMAIL || 'noreply@collabclash.com',
        subject: 'Reset your CollabClash password',
        text: `Click the following link to reset your password: ${resetUrl}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #6366F1;">Reset Your Password</h2>
                <p>You requested to reset your password. Click the button below to proceed:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}"
                       style="background-color: #6366F1; color: white; padding: 12px 30px;
                              text-decoration: none; border-radius: 6px; display: inline-block;">
                        Reset Password
                    </a>
                </div>
                <p>Or copy and paste this link into your browser:</p>
                <p style="background-color: #f8fafc; padding: 10px; word-break: break-all;">
                    ${resetUrl}
                </p>
                <p>This link will expire in 1 hour.</p>
                <p>If you didn't request a password reset, you can safely ignore this email.</p>
                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                <p style="color: #64748b; font-size: 12px;">
                    CollabClash - Find your perfect collaborator
                </p>
            </div>
        `
    };

    try {
        await sgMail.send(msg);
        console.log('Password reset email sent to:', email);
        return true;
    } catch (error) {
        console.error('Error sending password reset email:', error);
        if (error.response) {
            console.error(error.response.body);
        }
        return false;
    }
};

/**
 * Send welcome email after profile setup
 */
const sendWelcomeEmail = async (email, fullName) => {
    const msg = {
        to: email,
        from: process.env.FROM_EMAIL || 'noreply@collabclash.com',
        subject: 'Welcome to CollabClash! 🎉',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #6366F1;">Welcome to CollabClash, ${fullName}! 🎉</h2>
                <p>Your profile is all set up! You're now ready to discover amazing creators and start collaborating.</p>
                <h3>What's next?</h3>
                <ul>
                    <li>Start swiping to discover creators</li>
                    <li>Match with collaborators</li>
                    <li>Start chatting and create projects</li>
                    <li>Build your portfolio together</li>
                </ul>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.FRONTEND_URL}/discover"
                       style="background-color: #6366F1; color: white; padding: 12px 30px;
                              text-decoration: none; border-radius: 6px; display: inline-block;">
                        Start Discovering
                    </a>
                </div>
                <p>Happy collaborating!</p>
                <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                <p style="color: #64748b; font-size: 12px;">
                    CollabClash - Find your perfect collaborator
                </p>
            </div>
        `
    };

    try {
        await sgMail.send(msg);
        console.log('Welcome email sent to:', email);
        return true;
    } catch (error) {
        console.error('Error sending welcome email:', error);
        return false;
    }
};

module.exports = {
    sendVerificationEmail,
    sendPasswordResetEmail,
    sendWelcomeEmail
};
