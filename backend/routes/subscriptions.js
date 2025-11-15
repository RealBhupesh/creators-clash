const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const { authenticateToken } = require('../middleware/auth');
const { query } = require('../config/database');

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * POST /api/subscriptions
 * Create a subscription (Section 9.1, 9.2)
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const { plan_type, billing_cycle } = req.body; // 'PRO' or 'TEAM', 'MONTHLY' or 'ANNUAL'

        // Define pricing (in paise for Razorpay)
        const pricing = {
            PRO: {
                MONTHLY: 49900, // ₹499
                ANNUAL: 499900   // ₹4,999
            },
            TEAM: {
                MONTHLY: 199900,  // ₹1,999
                ANNUAL: 1999900   // ₹19,999
            }
        };

        const amount = pricing[plan_type][billing_cycle];

        if (!amount) {
            return res.status(400).json({
                success: false,
                error: 'Invalid plan or billing cycle'
            });
        }

        // Create Razorpay subscription
        const subscription = await razorpay.subscriptions.create({
            plan_id: process.env[`RAZORPAY_${plan_type}_${billing_cycle}_PLAN_ID`],
            customer_notify: 1,
            total_count: billing_cycle === 'ANNUAL' ? 1 : 12,
            notes: {
                user_id: userId,
                plan_type: plan_type
            }
        });

        // Save subscription to database
        const endDate = billing_cycle === 'ANNUAL'
            ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        await query(
            `INSERT INTO subscriptions (user_id, plan_type, razorpay_subscription_id, end_date)
             VALUES ($1, $2, $3, $4)`,
            [userId, plan_type, subscription.id, endDate]
        );

        // Update user premium status
        await query(
            'UPDATE users SET is_premium = true WHERE id = $1',
            [userId]
        );

        res.status(201).json({
            success: true,
            data: {
                subscription_id: subscription.id,
                plan_type: plan_type,
                billing_cycle: billing_cycle,
                amount: amount / 100, // Convert back to rupees
                end_date: endDate
            },
            message: 'Subscription created successfully'
        });
    } catch (error) {
        console.error('Create subscription error:', error);
        res.status(500).json({
            success: false,
            error: 'Error creating subscription'
        });
    }
});

/**
 * GET /api/subscriptions/current
 * Get current subscription
 */
router.get('/current', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await query(
            `SELECT * FROM subscriptions
             WHERE user_id = $1 AND status = 'ACTIVE'
             ORDER BY created_at DESC
             LIMIT 1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.json({
                success: true,
                data: {
                    plan_type: 'FREE',
                    status: 'ACTIVE'
                }
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Get subscription error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching subscription'
        });
    }
});

/**
 * POST /api/subscriptions/cancel
 * Cancel subscription
 */
router.post('/cancel', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        // Get active subscription
        const subResult = await query(
            `SELECT * FROM subscriptions
             WHERE user_id = $1 AND status = 'ACTIVE'
             ORDER BY created_at DESC
             LIMIT 1`,
            [userId]
        );

        if (subResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No active subscription found'
            });
        }

        const subscription = subResult.rows[0];

        // Cancel with Razorpay
        if (subscription.razorpay_subscription_id) {
            await razorpay.subscriptions.cancel(subscription.razorpay_subscription_id);
        }

        // Update database
        await query(
            'UPDATE subscriptions SET status = $1 WHERE id = $2',
            ['CANCELLED', subscription.id]
        );

        // User keeps premium until end date
        res.json({
            success: true,
            message: 'Subscription cancelled. Access continues until ' + subscription.end_date
        });
    } catch (error) {
        console.error('Cancel subscription error:', error);
        res.status(500).json({
            success: false,
            error: 'Error cancelling subscription'
        });
    }
});

/**
 * GET /api/payments/history
 * Get payment history
 */
router.get('/payments/history', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await query(
            `SELECT * FROM subscriptions
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Get payment history error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching payment history'
        });
    }
});

module.exports = router;
