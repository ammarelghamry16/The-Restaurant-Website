const path = require('path');
const fs = require('fs').promises;
const databaseOps = require('../services/databaseOps');
const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Customer = require('../models/Customer');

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
        // Add customer management methods
        this.createCustomer = this.createCustomer.bind(this);
        this.getAllCustomers = this.getAllCustomers.bind(this);
        this.getCustomerById = this.getCustomerById.bind(this);
        this.updateCustomer = this.updateCustomer.bind(this);
        this.deleteCustomer = this.deleteCustomer.bind(this);
    }

    // ==================== HELPER METHODS ====================

    // /**
    //  * Check if the request is an AJAX request
    //  * @param {Object} req - Express request object
    //  * @returns {boolean} - True if request is AJAX
    //  */
    // isAjaxRequest(req) {
    //     return req.xhr || req.headers['x-requested-with'] === 'XMLHttpRequest';
    // }

    // /**
    //  * Render response based on request type (AJAX or regular)
    //  * @param {Object} req - Express request object
    //  * @param {Object} res - Express response object
    //  * @param {string} view - View template to render
    //  * @param {Object} data - Data to pass to the view
    //  */
    // renderResponse(req, res, view, data = {}) {
    //     if (this.isAjaxRequest(req)) {
    //         // For AJAX requests, render only the content
    //         res.render(view, { ...data, layout: false });
    //     } else {
    //         // For regular requests, render with admin layout
    //         res.render(view, {
    //             ...data,
    //             layout: 'layouts/AdminLayout'
    //         });
    //     }
    // }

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

        res.render('pages/admin/dashboard', {
            layout: 'layouts/AdminLayout',
            path: '/admin/dashboard',
            title: 'Dashboard Overview',
            user: req.session.user
        });
    }

    async getHome(req, res) {
        try {
            const slides = await databaseOps.heroSlider.getAllSlides();
            res.render('pages/admin/Home', {
                layout: 'layouts/AdminLayout',
                path: '/admin/home',
                title: 'Home Management',
                user: req.session.user,
                heroSlides: slides
            });
        } catch (error) {
            console.error('Error in getHome:', error);
            res.render('pages/admin/Home', {
                layout: 'layouts/AdminLayout',
                path: '/admin/home',
                title: 'Home Management',
                user: req.session.user,
                heroSlides: []
            });
        }
    }

    getMenu(req, res) {
        res.render('pages/admin/menu', {
            layout: 'layouts/AdminLayout',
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

            res.render('pages/admin/reservations', {
                layout: 'layouts/AdminLayout',
                path: '/admin/reservations',
                title: 'Reservations',
                user: req.session.user,
                reservations: reservations
            });
        } catch (error) {
            console.error('Error fetching reservations:', error);
            res.render('pages/admin/reservations', {
                layout: 'layouts/AdminLayout',
                path: '/admin/reservations',
                title: 'Reservations',
                user: req.session.user,
                reservations: [],
                error: 'Failed to load reservations'
            });
        }
    }

    async getCustomers(req, res) {
        try {
            const customers = await User.find({ role: 'user' });
            res.render('pages/admin/customers', {
                layout: 'layouts/AdminLayout',
                path: '/admin/customers',
                title: 'Customer Management',
                user: req.session.user,
                customers: customers
            });
        } catch (error) {
            console.error('Error fetching customers:', error);
            res.render('pages/admin/customers', {
                layout: 'layouts/AdminLayout',
                path: '/admin/customers',
                title: 'Customer Management',
                user: req.session.user,
                customers: [],
                error: 'Failed to load customers'
            });
        }
    }

    getStaff(req, res) {
        res.render('pages/admin/staff', {
            layout: 'layouts/AdminLayout',
            path: '/admin/staff',
            title: 'Staff Management',
            user: req.session.user
        });
    }

    getReports(req, res) {
        res.render('pages/admin/reports', {
            layout: 'layouts/AdminLayout',
            path: '/admin/reports',
            title: 'Reports & Analytics',
            user: req.session.user
        });
    }

    getSettings(req, res) {
        res.render('pages/admin/settings', {
            layout: 'layouts/AdminLayout',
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
            const slides = await databaseOps.heroSlider.getAllSlides();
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

            const result = await databaseOps.heroSlider.addSlide(slideData);

            // Get all slides after adding the new one
            const slides = await databaseOps.heroSlider.getAllSlides();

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
            const existingSlide = await databaseOps.heroSlider.getAllSlides();
            const slideToUpdate = existingSlide.find(slide => slide._id.toString() === req.params.id);

            if (!slideToUpdate) {
                return res.status(404).json({ success: false, error: 'Slide not found' });
            }

            // If a new image was uploaded, delete the old one
            if (req.file && slideToUpdate.imagePath) {
                const oldImagePath = path.join(__dirname, '../../public', slideToUpdate.imagePath);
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
                imagePath: req.file ? '/images/hero-slides/' + req.file.filename : slideToUpdate.imagePath
            };

            // Update the slide
            const result = await databaseOps.heroSlider.updateSlide(req.params.id, updateData);

            // Get all slides after update
            const slides = await databaseOps.heroSlider.getAllSlides();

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
            const imagePath = req.body.imagePath;
            console.log(`deleteSlide(): imagePath sent is "${imagePath}"`);
            if (!imagePath) {
                return res.status(404).json({ success: false, error: 'Image path not provided' });
            }

            // Delete the image file if it exists
            if (imagePath) {
                const fullImagePath = path.join(__dirname, '../../public', imagePath);
                try {
                    await fs.unlink(fullImagePath);
                    console.log('Image file deleted:', fullImagePath);
                } catch (error) {
                    console.error('Error deleting image file:', error);
                    // Continue with slide deletion even if image deletion fails
                }
            }

            // Delete the slide from database
            const result = await databaseOps.heroSlider.deleteSlide(req.params.id);
            res.json({ success: true, data: result });
        } catch (error) {
            console.error('Error deleting slide:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }

    // ==================== CUSTOMER MANAGEMENT METHODS ====================

    async createCustomer(req, res) {
        try {
            const { firstName, lastName, email, password } = req.body;

            // Check if customer already exists
            const existingCustomer = await User.findOne({ email });
            if (existingCustomer) {
                return res.status(400).json({
                    success: false,
                    message: 'Customer with this email already exists'
                });
            }

            // Create new customer
            const customer = new User({
                firstName,
                lastName,
                email,
                password,
                role: 'user'
            });

            await customer.save();

            res.status(201).json({
                success: true,
                message: 'Customer created successfully',
                data: {
                    id: customer._id,
                    firstName: customer.firstName,
                    lastName: customer.lastName,
                    email: customer.email
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error creating customer',
                error: error.message
            });
        }
    }

    async getAllCustomers(req, res) {
        try {
            console.log('Fetching all customers...');
            const customers = await User.find({ role: 'user' }).select('-password');
            console.log('Found customers:', customers);

            if (!customers) {
                console.log('No customers found in database');
                return res.json([]);
            }

            res.json({
                success: true,
                data: customers
            });
        } catch (error) {
            console.error('Error in getAllCustomers:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching customers',
                error: error.message
            });
        }
    }

    async getCustomerById(req, res) {
        try {
            const customer = await User.findOne({ _id: req.params.id, role: 'user' }).select('-password');
            if (!customer) {
                return res.status(404).json({
                    success: false,
                    message: 'Customer not found'
                });
            }
            res.json(customer);
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error fetching customer',
                error: error.message
            });
        }
    }

    async updateCustomer(req, res) {
        try {
            const { firstName, lastName, email } = req.body;
            const customer = await User.findOne({ _id: req.params.id, role: 'user' });

            if (!customer) {
                return res.status(404).json({
                    success: false,
                    message: 'Customer not found'
                });
            }

            // Update fields
            customer.firstName = firstName || customer.firstName;
            customer.lastName = lastName || customer.lastName;
            customer.email = email || customer.email;

            await customer.save();

            res.json({
                success: true,
                message: 'Customer updated successfully',
                data: {
                    id: customer._id,
                    firstName: customer.firstName,
                    lastName: customer.lastName,
                    email: customer.email
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error updating customer',
                error: error.message
            });
        }
    }

    async deleteCustomer(req, res) {
        try {
            const customer = await User.findOneAndDelete({ _id: req.params.id, role: 'user' });
            if (!customer) {
                return res.status(404).json({
                    success: false,
                    message: 'Customer not found'
                });
            }
            res.json({
                success: true,
                message: 'Customer deleted successfully'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error deleting customer',
                error: error.message
            });
        }
    }
}

// Create a single instance of the controller
const adminController = new AdminController();

// Export the instance
module.exports = { adminController }; 