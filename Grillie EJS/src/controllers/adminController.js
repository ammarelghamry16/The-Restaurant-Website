const path = require('path');
const fs = require('fs').promises;
const { databaseOps } = require('../services/databaseOps');
const User = require('../models/User');
const Reservation = require('../models/Reservation');

class AdminController {
    constructor() {
        // Bind methods to preserve 'this' context
        this.setAdminPath = this.setAdminPath.bind(this);
        this.getDashboard = this.getDashboard.bind(this);
        this.getHome = this.getHome.bind(this);
        this.getMenu = this.getMenu.bind(this);
        this.getReservations = this.getReservations.bind(this);
        this.getCustomers = this.getCustomers.bind(this);
        this.getStaff = this.getStaff.bind(this);
        this.getReports = this.getReports.bind(this);
        this.getSettings = this.getSettings.bind(this);
        this.logout = this.logout.bind(this);
        this.getAllSlides = this.getAllSlides.bind(this);
        this.addSlide = this.addSlide.bind(this);
        this.updateSlide = this.updateSlide.bind(this);
        this.deleteSlide = this.deleteSlide.bind(this);
        this.handleImageUpload = this.handleImageUpload.bind(this);
    }

    // ==================== HELPER METHODS ====================

    /**
     * Check if the request is an AJAX request
     * @param {Object} req - Express request object
     * @returns {boolean} - True if request is AJAX
     */
    isAjaxRequest(req) {
        return req.xhr || req.headers['x-requested-with'] === 'XMLHttpRequest';
    }

    /**
     * Render response based on request type (AJAX or regular)
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {string} view - View template to render
     * @param {Object} data - Data to pass to the view
     */
    renderResponse(req, res, view, data = {}) {
        if (this.isAjaxRequest(req)) {
            // For AJAX requests, render only the content
            res.render(view, { ...data, layout: false });
        } else {
            // For regular requests, render with admin layout
            res.render(view, {
                ...data,
                layout: 'layouts/AdminLayout'
            });
        }
    }

    /**
     * Handle image upload and return the path
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    handleImageUpload(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ error: 'No image file provided' });
            }

            // Return the relative path to the uploaded image
            const imagePath = '/images/hero-slides/' + req.file.filename;
            res.json({ imagePath });
        } catch (error) {
            console.error('Error uploading image:', error);
            res.status(500).json({ error: 'Failed to upload image' });
        }
    }

    // ==================== MIDDLEWARE ====================

    /**
     * Set admin path for all admin views
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    setAdminPath(req, res, next) {
        res.locals.path = '/admin' + req.path;
        next();
    }

    // ==================== DASHBOARD METHODS ====================

    getDashboard(req, res) {
        // Check if user is authenticated
        if (!req.session.user) {
            return res.redirect('/admin/login');
        }

        // Check if user has admin/staff role
        if (!['admin', 'staff'].includes(req.session.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Admin privileges required.'
            });
        }

        this.renderResponse(req, res, 'pages/admin/dashboard', {
            path: '/admin/dashboard',
            title: 'Dashboard Overview',
            user: req.session.user
        });
    }

    async getHome(req, res) {
        try {
            const slides = await databaseOps.getAllSlides();
            this.renderResponse(req, res, 'pages/admin/Home', {
                path: '/admin/home',
                title: 'Home Management',
                user: req.session.user,
                heroSlides: slides
            });
        } catch (error) {
            console.error('Error in getHome:', error);
            this.renderResponse(req, res, 'pages/admin/Home', {
                path: '/admin/home',
                title: 'Home Management',
                user: req.session.user,
                heroSlides: []
            });
        }
    }

    getMenu(req, res) {
        this.renderResponse(req, res, 'pages/admin/menu', {
            path: '/admin/menu',
            title: 'Menu Management',
            user: req.session.user
        });
    }

    async getReservations(req, res) {
        try {
            // Get all reservations
            const reservations = await Reservation.find()
                .sort({ date: 1, time: 1 });

            this.renderResponse(req, res, 'pages/admin/reservations', {
                path: '/admin/reservations',
                title: 'Reservations',
                user: req.session.user,
                reservations: reservations
            });
        } catch (error) {
            console.error('Error fetching reservations:', error);
            this.renderResponse(req, res, 'pages/admin/reservations', {
                path: '/admin/reservations',
                title: 'Reservations',
                user: req.session.user,
                reservations: [],
                error: 'Failed to load reservations'
            });
        }
    }

    getCustomers(req, res) {
        this.renderResponse(req, res, 'pages/admin/customers', {
            path: '/admin/customers',
            title: 'Customer Management',
            user: req.session.user
        });
    }

    getStaff(req, res) {
        this.renderResponse(req, res, 'pages/admin/staff', {
            path: '/admin/staff',
            title: 'Staff Management',
            user: req.session.user
        });
    }

    getReports(req, res) {
        this.renderResponse(req, res, 'pages/admin/reports', {
            path: '/admin/reports',
            title: 'Reports & Analytics',
            user: req.session.user
        });
    }

    getSettings(req, res) {
        this.renderResponse(req, res, 'pages/admin/settings', {
            path: '/admin/settings',
            title: 'Settings',
            user: req.session.user
        });
    }

    logout(req, res) {
        req.session.destroy((err) => {
            if (err) {
                console.error('Error destroying session:', err);
                return res.status(500).json({ error: 'Failed to logout' });
            }
            res.redirect('/admin/login');
        });
    }

    // ==================== HERO SLIDER METHODS ====================

    async getAllSlides(req, res) {
        try {
            const slides = await databaseOps.getAllSlides();
            res.json({
                success: true,
                data: slides
            });
        } catch (error) {
            console.error('Error fetching slides:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    async addSlide(req, res) {
        try {
            // Get the file path from the uploaded file
            const imagePath = req.file ? '/images/hero-slides/' + req.file.filename : null;

            // Create slide data with the file path
            const slideData = {
                ...req.body,
                imagePath
            };

            const result = await databaseOps.addSlide(slideData);

            // Get all slides after adding the new one
            const slides = await databaseOps.getAllSlides();

            res.json({
                success: true,
                data: result,
                slides: slides
            });
        } catch (error) {
            console.error('Error adding slide:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    async updateSlide(req, res) {
        try {
            // Get the existing slide to check if we need to delete the old image
            const existingSlide = await databaseOps.getSlideById(req.params.id);
            if (!existingSlide) {
                return res.status(404).json({ success: false, error: 'Slide not found' });
            }

            // If a new image was uploaded, delete the old one
            if (req.file && existingSlide.imagePath) {
                const oldImagePath = path.join(__dirname, '../../public', existingSlide.imagePath);
                try {
                    await fs.unlink(oldImagePath);
                    console.log('Old image file deleted:', oldImagePath);
                } catch (error) {
                    console.error('Error deleting old image file:', error);
                    // Continue with update even if old image deletion fails
                }
            }

            // Create update data
            const updateData = {
                ...req.body,
                imagePath: req.file ? '/images/hero-slides/' + req.file.filename : existingSlide.imagePath
            };

            // Update the slide
            const result = await databaseOps.updateSlide(req.params.id, updateData);

            // Get all slides after update
            const slides = await databaseOps.getAllSlides();

            res.json({
                success: true,
                data: result,
                slides: slides
            });
        } catch (error) {
            console.error('Error updating slide:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    async deleteSlide(req, res) {
        try {
            // First get the slide to get its image path
            const slide = await databaseOps.getSlideById(req.params.id);
            if (!slide) {
                return res.status(404).json({ success: false, error: 'Slide not found' });
            }

            // Delete the image file if it exists
            if (slide.imagePath) {
                const imagePath = path.join(__dirname, '../../public', slide.imagePath);
                try {
                    await fs.unlink(imagePath);
                    console.log('Image file deleted:', imagePath);
                } catch (error) {
                    console.error('Error deleting image file:', error);
                    // Continue with slide deletion even if image deletion fails
                }
            }

            // Delete the slide from database
            const result = await databaseOps.deleteSlide(req.params.id);
            res.json({ success: true, data: result });
        } catch (error) {
            console.error('Error deleting slide:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
}

// Create a single instance of the controller
const adminController = new AdminController();

// Export the instance
module.exports = { adminController }; 