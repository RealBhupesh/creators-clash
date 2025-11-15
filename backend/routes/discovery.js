const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { query } = require('../config/database');

/**
 * GET /api/discovery/profiles
 * Get discovery profiles based on matching algorithm (Section 4.4)
 */
router.get('/profiles', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const limit = parseInt(req.query.limit) || 10;

        // Get profiles the user hasn't swiped on yet
        const result = await query(
            `SELECT DISTINCT u.id, u.username, u.full_name, u.bio, u.location,
                    u.creator_type, u.profile_photo_url, u.is_verified,
                    cp.looking_for, cp.time_commitment, cp.collaboration_style,
                    (
                        -- Compatibility score calculation (Section 4.4)
                        -- Skill Complementarity: 40 points
                        CASE
                            WHEN u.creator_type IN ('Designer', 'Developer', 'Writer', 'Marketer')
                                AND u.creator_type != (SELECT creator_type FROM users WHERE id = $1)
                            THEN 40
                            ELSE 0
                        END +
                        -- Availability Match: 20 points
                        CASE
                            WHEN cp.time_commitment = (SELECT time_commitment FROM collaboration_preferences WHERE user_id = $1)
                            THEN 20
                            ELSE 10
                        END +
                        -- Location Proximity: 10 points
                        CASE
                            WHEN u.location = (SELECT location FROM users WHERE id = $1)
                            THEN 10
                            WHEN SPLIT_PART(u.location, ',', 2) = SPLIT_PART((SELECT location FROM users WHERE id = $1), ',', 2)
                            THEN 5
                            ELSE 0
                        END +
                        -- Activity Score: 10 points
                        CASE
                            WHEN u.last_active_at > NOW() - INTERVAL '24 hours'
                            THEN 10
                            WHEN u.last_active_at > NOW() - INTERVAL '7 days'
                            THEN 5
                            ELSE 0
                        END
                    ) as compatibility_score
             FROM users u
             LEFT JOIN collaboration_preferences cp ON u.id = cp.user_id
             WHERE u.id != $1
               AND u.id NOT IN (
                   SELECT swiped_id FROM swipes WHERE swiper_id = $1
               )
             ORDER BY compatibility_score DESC, u.last_active_at DESC
             LIMIT $2`,
            [userId, limit]
        );

        const profiles = [];

        for (const user of result.rows) {
            // Get skills for each profile
            const skillsResult = await query(
                'SELECT skill_name, expertise_level FROM skills WHERE user_id = $1',
                [user.id]
            );

            // Get portfolio preview
            const portfolioResult = await query(
                'SELECT id, title, media_url FROM portfolio_items WHERE user_id = $1 ORDER BY created_at DESC LIMIT 3',
                [user.id]
            );

            profiles.push({
                user: {
                    id: user.id,
                    username: user.username,
                    full_name: user.full_name,
                    bio: user.bio,
                    location: user.location,
                    creator_type: user.creator_type,
                    profile_photo_url: user.profile_photo_url,
                    is_verified: user.is_verified
                },
                skills: skillsResult.rows,
                portfolio: portfolioResult.rows,
                preferences: {
                    looking_for: user.looking_for,
                    time_commitment: user.time_commitment,
                    collaboration_style: user.collaboration_style
                },
                compatibility_score: user.compatibility_score
            });
        }

        res.json({
            success: true,
            data: profiles
        });
    } catch (error) {
        console.error('Get discovery profiles error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching profiles'
        });
    }
});

module.exports = router;
