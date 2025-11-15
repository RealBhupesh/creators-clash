const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { query } = require('../config/database');

/**
 * POST /api/projects
 * Create a new project (Section 7.1)
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const createdBy = req.user.id;
        const { title, description, type, start_date, end_date } = req.body;

        const result = await query(
            `INSERT INTO projects (title, description, type, start_date, end_date, created_by)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [title, description, type, start_date, end_date, createdBy]
        );

        const project = result.rows[0];

        // Add creator as project member
        await query(
            `INSERT INTO project_members (project_id, user_id, role, accepted)
             VALUES ($1, $2, $3, true)`,
            [project.id, createdBy, 'Project Lead']
        );

        res.status(201).json({
            success: true,
            data: project,
            message: 'Project created successfully'
        });
    } catch (error) {
        console.error('Create project error:', error);
        res.status(500).json({
            success: false,
            error: 'Error creating project'
        });
    }
});

/**
 * GET /api/projects
 * Get user's projects
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await query(
            `SELECT p.*, pm.role
             FROM projects p
             INNER JOIN project_members pm ON p.id = pm.project_id
             WHERE pm.user_id = $1
             ORDER BY p.created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Get projects error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching projects'
        });
    }
});

/**
 * GET /api/projects/:id
 * Get project details
 */
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Verify user is a member
        const memberCheck = await query(
            'SELECT * FROM project_members WHERE project_id = $1 AND user_id = $2',
            [id, userId]
        );

        if (memberCheck.rows.length === 0) {
            return res.status(403).json({
                success: false,
                error: 'Access denied'
            });
        }

        // Get project
        const projectResult = await query(
            'SELECT * FROM projects WHERE id = $1',
            [id]
        );

        // Get members
        const membersResult = await query(
            `SELECT u.id, u.username, u.full_name, u.profile_photo_url, pm.role, pm.accepted
             FROM project_members pm
             INNER JOIN users u ON pm.user_id = u.id
             WHERE pm.project_id = $1`,
            [id]
        );

        // Get tasks
        const tasksResult = await query(
            'SELECT * FROM tasks WHERE project_id = $1 ORDER BY created_at DESC',
            [id]
        );

        res.json({
            success: true,
            data: {
                project: projectResult.rows[0],
                members: membersResult.rows,
                tasks: tasksResult.rows
            }
        });
    } catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({
            success: false,
            error: 'Error fetching project'
        });
    }
});

/**
 * PUT /api/projects/:id
 * Update project
 */
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const { title, description, status } = req.body;

        // Verify user is project lead
        const memberCheck = await query(
            `SELECT * FROM project_members
             WHERE project_id = $1 AND user_id = $2 AND role = 'Project Lead'`,
            [id, userId]
        );

        if (memberCheck.rows.length === 0) {
            return res.status(403).json({
                success: false,
                error: 'Only project lead can update project'
            });
        }

        const result = await query(
            `UPDATE projects
             SET title = COALESCE($1, title),
                 description = COALESCE($2, description),
                 status = COALESCE($3, status)
             WHERE id = $4
             RETURNING *`,
            [title, description, status, id]
        );

        res.json({
            success: true,
            data: result.rows[0],
            message: 'Project updated successfully'
        });
    } catch (error) {
        console.error('Update project error:', error);
        res.status(500).json({
            success: false,
            error: 'Error updating project'
        });
    }
});

/**
 * POST /api/projects/:id/members
 * Add project member
 */
router.post('/:id/members', authenticateToken, async (req, res) => {
    try {
        const { id: projectId } = req.params;
        const { user_id, role } = req.body;

        const result = await query(
            `INSERT INTO project_members (project_id, user_id, role, accepted)
             VALUES ($1, $2, $3, false)
             RETURNING *`,
            [projectId, user_id, role]
        );

        // Create notification
        await query(
            `INSERT INTO notifications (user_id, type, content)
             VALUES ($1, 'PROJECT_INVITE', $2)`,
            [user_id, JSON.stringify({ project_id: projectId, inviter_id: req.user.id })]
        );

        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Member invited successfully'
        });
    } catch (error) {
        console.error('Add member error:', error);
        res.status(500).json({
            success: false,
            error: 'Error adding member'
        });
    }
});

/**
 * POST /api/projects/:id/tasks
 * Create task
 */
router.post('/:id/tasks', authenticateToken, async (req, res) => {
    try {
        const { id: projectId } = req.params;
        const createdBy = req.user.id;
        const { title, description, status, priority, due_date } = req.body;

        const result = await query(
            `INSERT INTO tasks (project_id, title, description, status, priority, due_date, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [projectId, title, description, status || 'TODO', priority || 'MEDIUM', due_date, createdBy]
        );

        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Task created successfully'
        });
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({
            success: false,
            error: 'Error creating task'
        });
    }
});

/**
 * PUT /api/tasks/:id
 * Update task
 */
router.put('/tasks/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority, due_date } = req.body;

        const result = await query(
            `UPDATE tasks
             SET title = COALESCE($1, title),
                 description = COALESCE($2, description),
                 status = COALESCE($3, status),
                 priority = COALESCE($4, priority),
                 due_date = COALESCE($5, due_date)
             WHERE id = $6
             RETURNING *`,
            [title, description, status, priority, due_date, id]
        );

        res.json({
            success: true,
            data: result.rows[0],
            message: 'Task updated successfully'
        });
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({
            success: false,
            error: 'Error updating task'
        });
    }
});

module.exports = router;
