const express = require('express');
const router = express.Router();
const { adminController } = require('../controllers/adminController');
const authController = require('../controllers/authController');
const upload = require('../middleware/upload');
const multer = require('multer');
const path = require('path');
const { requireRole, requireSessionAuth } = require('../middleware/authMiddleware');
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

// Configure multer for image upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/images/hero-slides');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'slider-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploadMulter = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        // Accept images only
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
            return cb(new Error('Only image files are allowed!'), false);
        }
        cb(null, true);
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// Session check route (no auth required)  
////////// NOT USED
router.get('/check-session', authController.checkSession);

// Apply session authentication and role-based middleware to all admin routes
// router.use(requireSessionAuth);
// router.use(requireRole('admin'));

// Apply the setAdminPath middleware to all admin routes
router.use(adminController.setAdminPath);

// Admin Dashboard Routes
router.get(['/', '/dashboard'], adminController.getDashboard);
router.get('/home', adminController.getHome);
router.get('/menu', adminController.getMenu);
router.get('/reservations', adminController.getReservations);
router.get('/customers', adminController.getCustomers);
router.get('/staff', adminController.getStaff);
router.get('/reports', adminController.getReports);
router.get('/settings', adminController.getSettings);
router.get('/logout', adminController.logout);

// Hero Slider Routes
// router.get('/home/sliders', adminController.getAllSlides);
router.post('/home/slider', upload.single('imagePath'), adminController.addSlide);
router.put('/home/slider/:id', upload.single('imagePath'), adminController.updateSlide);
router.delete('/home/slider/:id', adminController.deleteSlide);

// Image upload route
router.post('/upload-image', uploadMulter.single('image'), adminController.handleImageUpload);


/*======================================================*/
// Get all reservations with filtersAdd commentMore actions
router.get('/api/reservations', async (req, res) => {
    try {
        const { status } = req.query;
        let query = {};

        if (status && status !== 'all') {
            query.status = status;
        }

        const reservations = await Reservation.find(query)
            .sort({ date: 1, time: 1 })
            .lean();

        // Format dates for display
        const formattedReservations = reservations.map(reservation => ({
            ...reservation,
            date: new Date(reservation.date).toISOString().split('T')[0]
        }));

        res.json({
            success: true,
            reservations: formattedReservations
        });
    } catch (error) {
        console.error('Error fetching reservations:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch reservations'
        });
    }
});

// API: Get single reservation
router.get('/api/reservations/:id', async (req, res) => {
    try {
        const reservation = await Reservation.findById(req.params.id);
        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }
        res.json(reservation);
    } catch (error) {
        console.error('Error fetching reservation:', error);
        res.status(500).json({ message: 'Failed to fetch reservation' });
    }
});

// Update reservation status
router.put('/api/reservations/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: 'Reservation not found'
            });
        }

        // Update the status
        reservation.status = status;
        await reservation.save();

        // If confirming a reservation, update the table status
        if (status === 'confirmed') {
            const table = await Table.findOne({ number: reservation.tableNumber });
            if (table) {
                table.status = 'reserved';
                await table.save();
            }
        }

        res.json({
            success: true,
            message: 'Reservation status updated successfully',
            reservation
        });
    } catch (error) {
        console.error('Error updating reservation status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update reservation status'
        });
    }
});

// Delete a reservation
router.delete('/api/reservations/:id', requireSessionAuth, async (req, res) => {
    try {
        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({
                success: false,
                message: 'Reservation not found'
            });
        }

        // Get the table number before deleting the reservation
        const tableNumber = reservation.tableNumber;

        // Delete the reservation
        await reservation.deleteOne();

        // Update the table status to available
        const table = await Table.findOne({ number: tableNumber });
        if (table) {
            table.status = 'available';
            await table.save();
        }

        res.json({
            success: true,
            message: 'Reservation deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting reservation:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete reservation'
        });
    }
});

// Customer API Routes
router.get('/api/customers', adminController.getAllCustomers);
router.get('/api/customers/:id', adminController.getCustomerById);
router.put('/api/customers/:id', adminController.updateCustomer);
router.delete('/api/customers/:id', adminController.deleteCustomer);

module.exports = router; 