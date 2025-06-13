const User = require('../models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// JWT Secret Keys
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'your-access-token-secret';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'your-refresh-token-secret';

// Generate Access Token (short-lived)
const generateAccessToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            email: user.email,
            role: user.role
        },
        ACCESS_TOKEN_SECRET,
        { expiresIn: '15m' } // 15 minutes
    );
};

// Generate Refresh Token (long-lived)
const generateRefreshToken = (user) => {
    return jwt.sign(
        {
            id: user._id
        },
        REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' } // 7 days
    );
};

// Register a new user
exports.register = async (req, res) => {
    try {
        const { firstName, lastName, email, password, role = 'user' } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Create new user
        const user = new User({
            firstName,
            lastName,
            email,
            password,
            role // Default to 'user' if not specified
        });

        await user.save();

        // Handle authentication based on role
        if (user.role === 'user') {
            // Generate JWT tokens for normal users
            const accessToken = generateAccessToken(user);
            const refreshToken = generateRefreshToken(user);

            res.cookie('accessToken', accessToken, {
                httpOnly: true,
                maxAge: 15 * 60 * 1000 // 15 minutes
            });
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            });

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                accessToken,
                refreshToken,
                user: {
                    id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    address: user.address,
                    role: user.role
                }
            });
        } else {
            // For admin/staff, just return success without tokens
            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                user: {
                    id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: user.role
                }
            });
        }
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error registering user'
        });
    }
};

// Login user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });

        // If user not found or password doesn't match
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Handle authentication based on role
        if (user.role === 'user') {
            // Generate JWT tokens for normal users
            const accessToken = generateAccessToken(user);
            const refreshToken = generateRefreshToken(user);

            res.cookie('accessToken', accessToken, {
                httpOnly: true,
                maxAge: 15 * 60 * 1000 // 15 minutes
            });
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            });

            res.json({
                success: true,
                message: 'Login successful',
                accessToken,
                refreshToken,
                user: {
                    id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    address: user.address,
                    role: user.role
                }
            });
        } else if (user.role === 'admin' || user.role === 'staff') {
            // Create session for admin/staff
            req.session.user = {
                id: user._id,
                email: user.email,
                role: user.role,
                firstName: user.firstName,
                lastName: user.lastName
            };

            // For admin/staff, send success response with redirect URL
            res.json({
                success: true,
                message: 'Login successful',
                redirect: '/admin/dashboard',
                user: {
                    id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: user.role
                }
            });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during login'
        });
    }
};

// Logout user
exports.logout = async (req, res) => {
    try {
        // // Check if it's a JWT user (normal user)
        // const token = req.header('Authorization')?.replace('Bearer ', '');
        // if (token) {
        //     try {
        //         // Verify the token to get user info
        //         const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);

        //         // Here you could implement token blacklisting if needed
        //         // For now, we'll just return success as the client will remove the tokens
        //         return res.json({
        //             success: true,
        //             message: 'Logged out successfully',
        //             clearTokens: true // Signal to client to clear tokens
        //         });
        //     } catch (error) {
        //         // Token is invalid or expired, still return success
        //         return res.json({
        //             success: true,
        //             message: 'Logged out successfully',
        //             clearTokens: true
        //         });
        //     }
        // }

        // Check if it's a cookie-based user (normal user)
        const token = req.cookies.accessToken;
        if (token) {
            res.clearCookie('accessToken', {
                httpOnly: true,
            });
            res.clearCookie('refreshToken', {
                httpOnly: true,
            });
            return res.json({
                success: true,
                message: 'Logged out successfully'
            });
        }

        // Handle session-based logout (admin/staff)
        if (req.session) {
            req.session.destroy((err) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Error during logout'
                    });
                }
                return res.json({
                    success: true,
                    message: 'Logged out successfully'
                });
            });
        } else {
            res.json({
                success: true,
                message: 'Logged out successfully'
            });
        }
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during logout'
        });
    }
};

// Refresh Access Token (only for normal users)
exports.refreshAccessToken = async (req, res) => {
    // const { refreshToken } = req.body;
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
        return res.status(401).json({
            success: false,
            message: 'No refresh token provided'
        });
    }

    try {
        // Verify the refresh token
        const decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);

        // Find the user
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid refresh token'
            });
        }

        // Only allow refresh for normal users
        if (user.role !== 'user') {
            return res.status(403).json({
                success: false,
                message: 'Invalid user role for token refresh'
            });
        }

        // Generate new access token
        const accessToken = generateAccessToken(user);

        // Set new access token cookie
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            maxAge: 15 * 60 * 1000, // 15 minutes
        });

        res.json({
            success: true,
            message: 'Access token refreshed successfully',
            accessToken
        });
    } catch (error) {
        console.error('Token refresh error:', error);
        return res.status(401).json({
            success: false,
            message: 'Invalid refresh token'
        });
    }
};

// Update user profile
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const updates = req.body;

        // Find user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check for duplicate email if email is being updated
        if (updates.email && updates.email !== user.email) {
            const existingUser = await User.findOne({ email: updates.email });
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Email is already registered'
                });
            }
        }

        // Check for duplicate phone if phone is being updated
        if (updates.phoneNumber && updates.phoneNumber !== user.phoneNumber) {
            const existingUser = await User.findOne({ phoneNumber: updates.phoneNumber });
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Phone number is already registered'
                });
            }
        }

        // Update only the fields that were changed
        if (updates.firstName) user.firstName = updates.firstName;
        if (updates.lastName) user.lastName = updates.lastName;
        if (updates.email) user.email = updates.email;
        if (updates.phoneNumber !== undefined) user.phoneNumber = updates.phoneNumber;
        if (updates.address !== undefined) user.address = updates.address;

        console.log('Updated user:', user);

        await user.save();

        // Return updated user data
        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                address: user.address,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating profile: ' + error.message
        });
    }
};

exports.checkAuth = async (req, res) => {
    try {
        // Check if user exists in request (set by auth middleware)
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated'
            });
        }

        // Find user in database
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'User account is inactive'
            });
        }

        const accessToken = generateAccessToken(user);
        // Return user data
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            maxAge: 15 * 60 * 1000 // 15 minutes
        });
        return res.json({
            success: true,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                address: user.address,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Auth check error:', error);
        return res.status(500).json({
            success: false,
            authenticated: false,
            message: 'Error checking authentication status'
        });
    }
};

// Check session status
exports.checkSession = async (req, res) => {
    try {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'No active session'
            });
        }

        // Verify user still exists
        const user = await User.findById(req.session.user.id);
        if (!user) {
            req.session.destroy();
            return res.status(401).json({
                success: false,
                message: 'User no longer exists'
            });
        }

        // Check if user is still active
        if (!user.isActive) {
            req.session.destroy();
            return res.status(401).json({
                success: false,
                message: 'User account is inactive'
            });
        }

        // Return session info
        res.json({
            success: true,
            message: 'Session is valid',
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            },
            session: {
                expires: req.session.cookie.expires,
                maxAge: req.session.cookie.maxAge
            }
        });
    } catch (error) {
        console.error('Session check error:', error);
        res.status(500).json({
            success: false,
            message: 'Error checking session'
        });
    }
}; 