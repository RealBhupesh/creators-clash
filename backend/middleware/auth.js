const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token and authenticate user
 */
const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized',
                message: 'Authentication token required'
            });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) {
                return res.status(403).json({
                    success: false,
                    error: 'Forbidden',
                    message: 'Invalid or expired token'
                });
            }

            req.user = user;
            next();
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: 'Internal Server Error',
            message: 'Error authenticating token'
        });
    }
};

/**
 * Middleware to check if user is premium
 */
const requirePremium = (req, res, next) => {
    if (!req.user.is_premium) {
        return res.status(403).json({
            success: false,
            error: 'Premium Required',
            message: 'This feature requires a premium subscription'
        });
    }
    next();
};

/**
 * Generate JWT token
 */
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            username: user.username,
            is_premium: user.is_premium
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRY || '24h' }
    );
};

module.exports = {
    authenticateToken,
    requirePremium,
    generateToken
};
