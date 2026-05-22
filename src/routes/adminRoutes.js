const express = require('express');
const router = express.Router();
const { adminController } = require('../controllers/adminController');
const authController = require('../controllers/authController');
const upload = require('../middleware/uploadMiddleware');
const { requireRole, requireSessionAuth } = require('../middleware/authMiddleware');
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');

// Apply the setAdminPath middleware to all admin routes
router.use(adminController.setAdminPath);

// Admin Dashboard Routes - Protected
router.get(['/', '/dashboard'], requireSessionAuth, requireRole('admin'), adminController.getDashboard);
router.get('/home', requireSessionAuth, requireRole('admin'), adminController.getHome);
router.get('/menu', requireSessionAuth, requireRole('admin'), adminController.getMenu);
router.get('/customers', requireSessionAuth, requireRole('admin'), adminController.getCustomers);
router.get('/track-order', requireSessionAuth, requireRole('admin'), adminController.getTrackOrder);
router.get('/staff', requireSessionAuth, requireRole('admin'), adminController.getStaff);
router.get('/faq', requireSessionAuth, requireRole('admin'), adminController.getFAQ);
router.get('/settings', requireSessionAuth, requireRole('admin'), adminController.getSettings);
router.post('/logout', requireSessionAuth, requireRole('admin'), adminController.logout);

// Hero Slider Routes - Protected
router.post('/home/slider', requireSessionAuth, requireRole('admin'), upload.single('imagePath'), adminController.addSlide);
router.put('/home/slider/:id', requireSessionAuth, requireRole('admin'), upload.single('imagePath'), adminController.updateSlide);
router.delete('/home/slider/:id', requireSessionAuth, requireRole('admin'), adminController.deleteSlide);

// Image upload route - Protected
router.post('/upload-image', requireSessionAuth, requireRole('admin'), upload.single('image'), adminController.handleImageUpload);

// Menu Management Routes - Protected
router.post('/menu/items', requireSessionAuth, requireRole('admin'), upload.single('image'), adminController.createMenuItem);
router.put('/menu/items/:id', requireSessionAuth, requireRole('admin'), upload.single('image'), adminController.updateMenuItem);
router.delete('/menu/items/:id', requireSessionAuth, requireRole('admin'), adminController.deleteMenuItem);

// Reservation Routes - Unprotected
router.get('/reservations', adminController.getReservations);

// Track Order Routes

/*======================================================*/
// Get all reservations with filters - Unprotected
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

// API: Get single reservation - Unprotected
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

// Update reservation status - Unprotected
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

// Delete a reservation - Unprotected
router.delete('/api/reservations/:id', async (req, res) => {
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

// Track Order Routes

// Customer API Routes - Protected
router.get('/api/customers', requireSessionAuth, requireRole('admin'), adminController.getAllCustomers);
router.get('/api/customers/:id', requireSessionAuth, requireRole('admin'), adminController.getCustomerById);
router.put('/api/customers/:id', requireSessionAuth, requireRole('admin'), adminController.updateCustomer);
router.delete('/api/customers/:id', requireSessionAuth, requireRole('admin'), adminController.deleteCustomer);

// FAQ API routes - Protected
router.get('/api/faqs', requireSessionAuth, requireRole('admin'), adminController.getAllFAQs);
router.get('/api/faqs/:id', requireSessionAuth, requireRole('admin'), adminController.getFAQById);
router.post('/api/faqs', requireSessionAuth, requireRole('admin'), adminController.createFAQ);
router.put('/api/faqs/:id', requireSessionAuth, requireRole('admin'), adminController.updateFAQ);
router.delete('/api/faqs/:id', requireSessionAuth, requireRole('admin'), adminController.deleteFAQ);

// Comments routes - Protected
router.get('/comments', requireSessionAuth, requireRole('admin'), adminController.getComments);
router.get('/api/comments', requireSessionAuth, requireRole('admin'), adminController.getAllComments);
router.put('/api/comments/:id/moderate', requireSessionAuth, requireRole('admin'), adminController.moderateComment);
router.delete('/api/comments/:id', requireSessionAuth, requireRole('admin'), adminController.deleteComment);

// Settings routes - Protected
router.get('/settings', requireSessionAuth, requireRole('admin'), adminController.getSettings);
router.put('/api/settings', requireSessionAuth, requireRole('admin'), adminController.updateSettings);

// Staff management routes - Protected
router.get('/staff', requireSessionAuth, requireRole('admin'), adminController.getStaff);
router.get('/api/staff', requireSessionAuth, requireRole('admin'), adminController.getStaff);
router.post('/api/staff', requireSessionAuth, requireRole('admin'), adminController.createStaff);
router.get('/api/staff/:id', requireSessionAuth, requireRole('admin'), adminController.getStaffById);
router.put('/api/staff/:id', requireSessionAuth, requireRole('admin'), adminController.updateStaff);
router.delete('/api/staff/:id', requireSessionAuth, requireRole('admin'), adminController.deleteStaff);

module.exports = router; 