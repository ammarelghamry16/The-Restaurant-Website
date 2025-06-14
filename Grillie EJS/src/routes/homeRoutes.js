const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const Reservation = require('../models/Reservation');
const Comment = require('../models/Comment');

// Authentication routes
router.post('/auth/signup', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/refresh', authController.refreshAccessToken);
router.post('/auth/logout', authController.logout);
router.put('/auth/profile', authMiddleware.verifyAccessToken, authController.updateProfile);

router.get('/auth/check', authMiddleware.verifyRefreshToken, authController.checkAuth)


// Checkout routes
router.post('/checkout', authMiddleware.verifyAccessToken, homeController.initiateCheckout);
router.get('/success', homeController.getSuccessPage);
router.get('/api/orders/session/:sessionId', authMiddleware.verifyAccessToken, homeController.getOrderBySession);

// Public routes
router.get('/', (req, res) => homeController.getHome(req, res));
router.get('/about', (req, res) => homeController.getAboutPage(req, res));
router.get('/menu', authMiddleware.optionalAuth, (req, res) => homeController.getMenu(req, res));
router.get('/chefs', (req, res) => homeController.getOurChefs(req, res));
router.get('/contact', (req, res) => homeController.getContactPage(req, res));


router.post('/order/pastOrders', homeController.saveOrder);



/* ====================================== Yassen =========================================  */

router.get('/api/reservations', authMiddleware.verifyAccessToken, async (req, res) => {
    try {
        const { date, status } = req.query;
        let query = {};

        // Add date filter if provided
        if (date) {
            query.date = date;
        }

        // Add status filter if provided and not 'all'
        if (status && status !== 'all') {
            query.status = status;
        }

        const reservations = await Reservation.find(query)
            .sort({ date: 1, time: 1 });

        res.json(reservations);
    } catch (error) {
        console.error('Error fetching reservations:', error);
        res.status(500).json({ message: 'Failed to fetch reservations' });
    }
});

// Create a new reservation
router.post('/api/reservations', async (req, res) => {
    try {
        const { tableNumber, date, time, name, phone } = req.body;

        // Validate required fields
        if (!tableNumber || !date || !time || !name || !phone) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Validate table number
        if (tableNumber < 1 || tableNumber > 20) {
            return res.status(400).json({ message: 'Invalid table number' });
        }

        // Check if table is already reserved for the given date and time
        const existingReservation = await Reservation.findOne({
            tableNumber,
            date,
            time,
            status: { $ne: 'cancelled' }
        });

        if (existingReservation) {
            return res.status(400).json({ message: 'This table is already reserved for the selected time' });
        }

        // Create new reservation
        const reservation = new Reservation({
            tableNumber,
            date,
            time,
            name,
            phone,
            status: 'pending'
        });

        await reservation.save();

        res.status(201).json({
            message: 'Reservation created successfully',
            reservation
        });
    } catch (error) {
        console.error('Reservation creation error:', error);
        res.status(500).json({ message: 'Failed to create reservation. Please try again.' });
    }
});

// Update reservation status
router.patch('/api/reservations/:id', authMiddleware.verifyAccessToken, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const reservation = await Reservation.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        res.json(reservation);
    } catch (error) {
        console.error('Error updating reservation:', error);
        res.status(500).json({ message: 'Failed to update reservation' });
    }
});

// Get reservation details
router.get('/api/reservations/:id', authMiddleware.verifyAccessToken, async (req, res) => {
    try {
        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({ message: 'Reservation not found' });
        }

        res.json(reservation);
    } catch (error) {
        console.error('Error fetching reservation details:', error);
        res.status(500).json({ message: 'Failed to fetch reservation details' });
    }
});


/* ====================================== khaled =========================================  */
router.post('/comments/submit', async (req, res) => {
    try {
        const { username, email, comment } = req.body;

        // Simple validation
        if (!username || !email || !comment) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const savedCommnet = await Comment.create({
            username,
            email,
            comment,
        });
        //  Send success response with status 201
        res.status(201).json(savedCommnet);
    } catch (error) {
        console.error('Error submitting comment:', error);
        res.status(500).json({ error: 'Error saving comment' });
    }
});
// GET /comments
router.get('/comments/comments', async (req, res) => {
    try {
        const comments = await Comment.find();
        res.json(comments);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch comments' });
    }
});
module.exports = router; 