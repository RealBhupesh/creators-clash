const express = require('express');
const router = express.Router();
const { authenticateToken, requirePremium } = require('../middleware/auth');
const { query } = require('../config/database');

/**
 * POST /api/swipes
 * Record a swipe (Section 4.2)
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const swiperId = req.user.id;
        const { swiped_id, direction } = req.body;

        if (!['LEFT', 'RIGHT', 'UP'].includes(direction)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid swipe direction'
            });
        }

        // Check daily swipe limit for free users (Section 4.5)
        if (!req.user.is_premium) {
            const today = new Date().toISOString().split('T')[0];
            const swipeCountResult = await query(
                `SELECT COUNT(*) as count FROM swipes
                 WHERE swiper_id = $1 AND DATE(created_at) = $2`,
                [swiperId, today]
            );

            const swipeCount = parseInt(swipeCountResult.rows[0].count);

            if (swipeCount >= 50) {
                return res.status(429).json({
                    success: false,
                    error: 'Daily swipe limit reached',
                    message: 'Free users can swipe 50 times per day. Upgrade to Premium for unlimited swipes.',
                    swipes_remaining: 0
                });
            }
        }

        // Record swipe
        await query(
            'INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES ($1, $2, $3) ON CONFLICT (swiper_id, swiped_id) DO NOTHING',
            [swiperId, swiped_id, direction]
        );

        let isMatch = false;
        let match = null;

        // Check if it's a match (both swiped right on each other)
        if (direction === 'RIGHT' || direction === 'UP') {
            const matchCheckResult = await query(
                `SELECT * FROM swipes
                 WHERE swiper_id = $1 AND swiped_id = $2 AND direction IN ('RIGHT', 'UP')`,
                [swiped_id, swiperId]
            );

            if (matchCheckResult.rows.length > 0) {
                isMatch = true;

                // Create match (ensure user1_id < user2_id for uniqueness)
                const user1 = swiperId < swiped_id ? swiperId : swiped_id;
                const user2 = swiperId < swiped_id ? swiped_id : swiperId;

                const matchResult = await query(
                    `INSERT INTO matches (user1_id, user2_id)
                     VALUES ($1, $2)
                     ON CONFLICT (user1_id, user2_id) DO NOTHING
                     RETURNING *`,
                    [user1, user2]
                );

                if (matchResult.rows.length > 0) {
                    match = matchResult.rows[0];

                    // Create notification for both users
                    await query(
                        `INSERT INTO notifications (user_id, type, content)
                         VALUES
                            ($1, 'MATCH', $2),
                            ($3, 'MATCH', $4)`,
                        [
                            swiperId,
                            JSON.stringify({ match_id: match.id, user_id: swiped_id }),
                            swiped_id,
                            JSON.stringify({ match_id: match.id, user_id: swiperId })
                        ]
                    );
                }
            }
        }

        // Calculate swipes remaining
        const today = new Date().toISOString().split('T')[0];
        const swipeCountResult = await query(
            `SELECT COUNT(*) as count FROM swipes
             WHERE swiper_id = $1 AND DATE(created_at) = $2`,
            [swiperId, today]
        );
        const swipesUsed = parseInt(swipeCountResult.rows[0].count);
        const swipesRemaining = req.user.is_premium ? -1 : Math.max(0, 50 - swipesUsed);

        res.json({
            success: true,
            is_match: isMatch,
            match: match,
            swipes_remaining: swipesRemaining
        });
    } catch (error) {
        console.error('Record swipe error:', error);
        res.status(500).json({
            success: false,
            error: 'Error recording swipe'
        });
    }
});

/**
 * GET /api/matches
 * Get user's matches
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await query(
            `SELECT m.id as match_id, m.created_at as matched_at,
                    u.id, u.username, u.full_name, u.bio, u.profile_photo_url,
                    u.creator_type, u.location, u.is_verified,
                    (
                        SELECT created_at FROM messages
                        WHERE match_id = m.id
                        ORDER BY created_at DESC
                        LIMIT 1
                    ) as last_message_at
             FROM matches m
             INNER JOIN users u ON (
                 CASE
                     WHEN m.user1_id = $1 THEN m.user2_id
                     ELSE m.user1_id
                 END = u.id
             )
             WHERE m.user1_id = $1 OR m.user2_id = $1
             ORDER BY m.created_at DESC`,
            [userId]
        );

        const matches = result.rows.map(row => ({
            match: {
                id: row.match_id,
                created_at: row.matched_at
            },
            user: {
                id: row.id,
                username: row.username,
                full_name: row.full_name,
                bio: row.bio,
                profile_photo_url: row.profile_photo_url,
                creator_type: row.creator_type,
                location: row.location,
                is_verified: row.is_verified
            },
            last_message_at: row.last_message_at
        }));

        res.json({
            success: true,
            data: matches
        });
    } catch (error) {
        console.error('Get matches error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching matches'
        });
    }
});

module.exports = router;
