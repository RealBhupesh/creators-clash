const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const { query } = require('../config/database');
const { generateToken } = require('../middleware/auth');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/email');

/**
 * POST /api/auth/signup
 * Create a new user account
 */
router.post('/signup', [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
    body('full_name').isLength({ min: 2, max: 50 }),
    body('username').isLength({ min: 3, max: 20 }).matches(/^[a-zA-Z0-9_]+$/)
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'Validation Error',
                details: errors.array()
            });
        }

        const { email, password, full_name, username } = req.body;

        // Check if user already exists
        const existingUser = await query(
            'SELECT id FROM users WHERE email = $1 OR username = $2',
            [email, username]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                error: 'User already exists',
                message: 'Email or username already registered'
            });
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Create user
        const result = await query(
            `INSERT INTO users (email, password_hash, full_name, username)
             VALUES ($1, $2, $3, $4)
             RETURNING id, email, username, full_name, created_at`,
            [email, passwordHash, full_name, username]
        );

        const user = result.rows[0];

        // Generate verification code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        await query(
            'INSERT INTO email_verifications (email, code, expires_at) VALUES ($1, $2, $3)',
            [email, verificationCode, expiresAt]
        );

        // Send verification email
        await sendVerificationEmail(email, verificationCode);

        // Generate token
        const token = generateToken(user);

        res.status(201).json({
            success: true,
            message: 'Account created successfully. Please verify your email.',
            token,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                full_name: user.full_name
            }
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal Server Error',
            message: 'Error creating account'
        });
    }
});

/**
 * POST /api/auth/login
 * Login with email and password
 */
router.post('/login', [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: 'Validation Error',
                details: errors.array()
            });
        }

        const { email, password } = req.body;

        // Find user
        const result = await query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials',
                message: 'Email or password is incorrect'
            });
        }

        const user = result.rows[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials',
                message: 'Email or password is incorrect'
            });
        }

        // Update last active
        await query(
            'UPDATE users SET last_active_at = CURRENT_TIMESTAMP WHERE id = $1',
            [user.id]
        );

        // Generate token
        const token = generateToken(user);

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                full_name: user.full_name,
                profile_photo_url: user.profile_photo_url,
                is_verified: user.is_verified,
                is_premium: user.is_premium
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal Server Error',
            message: 'Error logging in'
        });
    }
});

/**
 * POST /api/auth/verify-email
 * Verify email with code
 */
router.post('/verify-email', [
    body('email').isEmail().normalizeEmail(),
    body('code').isLength({ min: 6, max: 6 })
], async (req, res) => {
    try {
        const { email, code } = req.body;

        const result = await query(
            `SELECT * FROM email_verifications
             WHERE email = $1 AND code = $2 AND verified = FALSE AND expires_at > CURRENT_TIMESTAMP`,
            [email, code]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Invalid or expired code'
            });
        }

        // Mark as verified
        await query(
            'UPDATE email_verifications SET verified = TRUE WHERE email = $1 AND code = $2',
            [email, code]
        );

        await query(
            'UPDATE users SET is_verified = TRUE WHERE email = $1',
            [email]
        );

        res.json({
            success: true,
            message: 'Email verified successfully'
        });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            success: false,
            error: 'Error verifying email'
        });
    }
});

/**
 * POST /api/auth/forgot-password
 * Send password reset email
 */
router.post('/forgot-password', [
    body('email').isEmail().normalizeEmail()
], async (req, res) => {
    try {
        const { email } = req.body;

        const userResult = await query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (userResult.rows.length === 0) {
            // Don't reveal if email exists for security
            return res.json({
                success: true,
                message: 'If the email exists, a reset link has been sent'
            });
        }

        const userId = userResult.rows[0].id;
        const resetToken = require('crypto').randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        await query(
            'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
            [userId, resetToken, expiresAt]
        );

        await sendPasswordResetEmail(email, resetToken);

        res.json({
            success: true,
            message: 'If the email exists, a reset link has been sent'
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({
            success: false,
            error: 'Error processing request'
        });
    }
});

/**
 * POST /api/auth/reset-password
 * Reset password with token
 */
router.post('/reset-password', [
    body('token').notEmpty(),
    body('new_password').isLength({ min: 8 })
], async (req, res) => {
    try {
        const { token, new_password } = req.body;

        const result = await query(
            `SELECT * FROM password_reset_tokens
             WHERE token = $1 AND used = FALSE AND expires_at > CURRENT_TIMESTAMP`,
            [token]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Invalid or expired reset token'
            });
        }

        const resetRecord = result.rows[0];
        const passwordHash = await bcrypt.hash(new_password, 10);

        await query(
            'UPDATE users SET password_hash = $1 WHERE id = $2',
            [passwordHash, resetRecord.user_id]
        );

        await query(
            'UPDATE password_reset_tokens SET used = TRUE WHERE token = $1',
            [token]
        );

        res.json({
            success: true,
            message: 'Password reset successfully'
        });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({
            success: false,
            error: 'Error resetting password'
        });
    }
});

/**
 * POST /api/auth/logout
 * Logout user (client-side token removal)
 */
router.post('/logout', (req, res) => {
    res.json({
        success: true,
        message: 'Logged out successfully'
    });
});

module.exports = router;
