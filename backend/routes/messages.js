const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { query } = require('../config/database');

/**
 * GET /api/conversations
 * Get user's conversations (Section 6.2)
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await query(
            `SELECT m.id as match_id,
                    u.id as user_id, u.username, u.full_name, u.profile_photo_url,
                    u.last_active_at,
                    (
                        SELECT content FROM messages
                        WHERE match_id = m.id
                        ORDER BY created_at DESC
                        LIMIT 1
                    ) as last_message_content,
                    (
                        SELECT created_at FROM messages
                        WHERE match_id = m.id
                        ORDER BY created_at DESC
                        LIMIT 1
                    ) as last_message_time,
                    (
                        SELECT COUNT(*) FROM messages
                        WHERE match_id = m.id
                          AND receiver_id = $1
                          AND read_at IS NULL
                    ) as unread_count,
                    CASE
                        WHEN u.last_active_at > NOW() - INTERVAL '5 minutes' THEN true
                        ELSE false
                    END as is_online
             FROM matches m
             INNER JOIN users u ON (
                 CASE
                     WHEN m.user1_id = $1 THEN m.user2_id
                     ELSE m.user1_id
                 END = u.id
             )
             WHERE m.user1_id = $1 OR m.user2_id = $1
             ORDER BY last_message_time DESC NULLS LAST`,
            [userId]
        );

        const conversations = result.rows.map(row => ({
            match_id: row.match_id,
            other_user: {
                id: row.user_id,
                username: row.username,
                full_name: row.full_name,
                profile_photo_url: row.profile_photo_url
            },
            last_message: row.last_message_content ? {
                content: row.last_message_content,
                created_at: row.last_message_time
            } : null,
            unread_count: parseInt(row.unread_count),
            is_online: row.is_online
        }));

        res.json({
            success: true,
            data: conversations
        });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching conversations'
        });
    }
});

/**
 * GET /api/conversations/:id/messages
 * Get messages in a conversation
 */
router.get('/:id/messages', authenticateToken, async (req, res) => {
    try {
        const { id: matchId } = req.params;
        const userId = req.user.id;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;

        // Verify user is part of this match
        const matchResult = await query(
            'SELECT * FROM matches WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
            [matchId, userId]
        );

        if (matchResult.rows.length === 0) {
            return res.status(403).json({
                success: false,
                error: 'Access denied'
            });
        }

        // Get messages
        const result = await query(
            `SELECT * FROM messages
             WHERE match_id = $1
             ORDER BY created_at DESC
             LIMIT $2 OFFSET $3`,
            [matchId, limit, offset]
        );

        // Mark messages as read
        await query(
            `UPDATE messages
             SET read_at = CURRENT_TIMESTAMP
             WHERE match_id = $1 AND receiver_id = $2 AND read_at IS NULL`,
            [matchId, userId]
        );

        res.json({
            success: true,
            data: result.rows.reverse() // Return in chronological order
        });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching messages'
        });
    }
});

/**
 * POST /api/conversations/:id/messages
 * Send a message
 */
router.post('/:id/messages', authenticateToken, async (req, res) => {
    try {
        const { id: matchId } = req.params;
        const senderId = req.user.id;
        const { receiver_id, message_type, content } = req.body;

        // Verify user is part of this match
        const matchResult = await query(
            'SELECT * FROM matches WHERE id = $1 AND (user1_id = $2 OR user2_id = $2)',
            [matchId, senderId]
        );

        if (matchResult.rows.length === 0) {
            return res.status(403).json({
                success: false,
                error: 'Access denied'
            });
        }

        // Insert message
        const result = await query(
            `INSERT INTO messages (sender_id, receiver_id, match_id, message_type, content)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [senderId, receiver_id, matchId, message_type, content]
        );

        // Create notification
        await query(
            `INSERT INTO notifications (user_id, type, content)
             VALUES ($1, 'MESSAGE', $2)`,
            [receiver_id, JSON.stringify({
                match_id: matchId,
                sender_id: senderId,
                message_id: result.rows[0].id
            })]
        );

        res.status(201).json({
            success: true,
            message: result.rows[0]
        });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({
            success: false,
            error: 'Error sending message'
        });
    }
});

/**
 * DELETE /api/messages/:id
 * Delete a message
 */
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Verify user is the sender
        const messageResult = await query(
            'SELECT * FROM messages WHERE id = $1 AND sender_id = $2',
            [id, userId]
        );

        if (messageResult.rows.length === 0) {
            return res.status(403).json({
                success: false,
                error: 'Access denied'
            });
        }

        await query('DELETE FROM messages WHERE id = $1', [id]);

        res.json({
            success: true,
            message: 'Message deleted successfully'
        });
    } catch (error) {
        console.error('Delete message error:', error);
        res.status(500).json({
            success: false,
            error: 'Error deleting message'
        });
    }
});

module.exports = router;
