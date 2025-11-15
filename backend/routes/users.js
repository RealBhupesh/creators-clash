const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { query } = require('../config/database');

/**
 * GET /api/users/:id
 * Get user profile
 */
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const userResult = await query(
            'SELECT id, email, username, full_name, bio, location, creator_type, profile_photo_url, cover_photo_url, is_verified, is_premium, created_at FROM users WHERE id = $1',
            [id]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        const user = userResult.rows[0];

        // Get skills
        const skillsResult = await query(
            'SELECT id, skill_name, expertise_level FROM skills WHERE user_id = $1',
            [id]
        );

        // Get portfolio
        const portfolioResult = await query(
            'SELECT id, title, description, media_url, link, created_at FROM portfolio_items WHERE user_id = $1 ORDER BY created_at DESC',
            [id]
        );

        // Get preferences
        const prefsResult = await query(
            'SELECT * FROM collaboration_preferences WHERE user_id = $1',
            [id]
        );

        // Get stats
        const statsResult = await query(
            `SELECT
                (SELECT COUNT(*) FROM projects p INNER JOIN project_members pm ON p.id = pm.project_id WHERE pm.user_id = $1 AND p.status = 'COMPLETED') as projects_completed,
                (SELECT COUNT(*) FROM follows WHERE following_id = $1) as followers,
                (SELECT COUNT(*) FROM follows WHERE follower_id = $1) as following,
                (SELECT COALESCE(AVG(overall_rating), 0) FROM reviews WHERE reviewed_id = $1) as rating`,
            [id]
        );

        res.json({
            success: true,
            data: {
                user,
                skills: skillsResult.rows,
                portfolio: portfolioResult.rows,
                preferences: prefsResult.rows[0] || null,
                stats: statsResult.rows[0]
            }
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching user profile'
        });
    }
});

/**
 * PUT /api/users/:id
 * Update user profile
 */
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        // Ensure user can only update their own profile
        if (req.user.id !== id) {
            return res.status(403).json({
                success: false,
                error: 'Forbidden',
                message: 'You can only update your own profile'
            });
        }

        const { full_name, bio, location, creator_type, profile_photo_url, cover_photo_url } = req.body;

        const result = await query(
            `UPDATE users
             SET full_name = COALESCE($1, full_name),
                 bio = COALESCE($2, bio),
                 location = COALESCE($3, location),
                 creator_type = COALESCE($4, creator_type),
                 profile_photo_url = COALESCE($5, profile_photo_url),
                 cover_photo_url = COALESCE($6, cover_photo_url)
             WHERE id = $7
             RETURNING *`,
            [full_name, bio, location, creator_type, profile_photo_url, cover_photo_url, id]
        );

        res.json({
            success: true,
            data: result.rows[0],
            message: 'Profile updated successfully'
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            error: 'Error updating profile'
        });
    }
});

/**
 * DELETE /api/users/:id
 * Delete user account
 */
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (req.user.id !== id) {
            return res.status(403).json({
                success: false,
                error: 'Forbidden'
            });
        }

        await query('DELETE FROM users WHERE id = $1', [id]);

        res.json({
            success: true,
            message: 'Account deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            error: 'Error deleting account'
        });
    }
});

/**
 * POST /api/users/:id/portfolio
 * Add portfolio item
 */
router.post('/:id/portfolio', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (req.user.id !== id) {
            return res.status(403).json({
                success: false,
                error: 'Forbidden'
            });
        }

        const { title, description, media_url, link } = req.body;

        const result = await query(
            'INSERT INTO portfolio_items (user_id, title, description, media_url, link) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [id, title, description, media_url, link]
        );

        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Portfolio item added successfully'
        });
    } catch (error) {
        console.error('Add portfolio error:', error);
        res.status(500).json({
            success: false,
            error: 'Error adding portfolio item'
        });
    }
});

/**
 * GET /api/users/:id/portfolio
 * Get user portfolio
 */
router.get('/:id/portfolio', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await query(
            'SELECT * FROM portfolio_items WHERE user_id = $1 ORDER BY created_at DESC',
            [id]
        );

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Get portfolio error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching portfolio'
        });
    }
});

module.exports = router;
