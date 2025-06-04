const jwt = require('jsonwebtoken');
const User = require('../models/User');


// JWT Secret Keys
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'your-access-token-secret';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'your-refresh-token-secret';

// Verify Access Token Middleware (for normal users only)
const verifyAccessToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access token is required'
        });
    }

    try {
        const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);
        // Only allow normal users to use JWT
        if (decoded.role !== 'user') {
            return res.status(403).json({
                success: false,
                message: 'JWT authentication is only for normal users'
            });
        }
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired access token'
        });
    }
};

// Session Authentication Middleware (for admin/staff only)
const requireSessionAuth = async (req, res, next) => {
    try {
        // Check if session middleware is initialized and session exists
        if (req.session === undefined || req.session === null) {
            return res.status(500).json({
                success: false,
                message: 'Session middleware not properly initialized'
            });
        }

        // Check if session has user data
        if (!req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'No user data in session'
            });
        }

        // Verify user exists in database
        const user = await User.findById(req.session.user.id);
        if (!user) {
            // If user not found, destroy the session
            req.session.destroy();
            return res.status(401).json({
                success: false,
                message: 'User no longer exists'
            });
        }

        // Verify user role is admin/staff
        if (user.role === 'user') {
            return res.status(403).json({
                success: false,
                message: 'Session authentication is only for admin/staff'
            });
        }

        // Verify user is still active
        if (!user.isActive) {
            req.session.destroy();
            return res.status(401).json({
                success: false,
                message: 'User account is inactive'
            });
        }

        // Add user to request object
        req.user = user;
        next();
    } catch (error) {
        console.error('Session authentication error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error during session authentication'
        });
    }
};

////////////////////////////////////
// SHOULD BE THERE VERIFY REFRESH TOKEN OR NOT ?
////////////////////////////////////


// Role-based middleware
const requireRole = (role) => {
    return (req, res, next) => {
        // For admin/staff routes, check session
        if (role === 'admin' || role === 'staff') {
            if (req.session && req.session.user && req.session.user.role === role) {
                return next();
            }
        }
        // For user routes, check JWT
        else if (role === 'user') {
            if (req.user && req.user.role === 'user') {
                return next();
            }
        }

        return res.status(403).json({
            success: false,
            message: 'Insufficient permissions'
        });
    };
};

module.exports = {
    verifyAccessToken,
    requireRole,
    requireSessionAuth
}; 