const databaseOps = require('../services/databaseOps');
// const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');
// Stripe is disabled for now
const stripe = null;
const Reservation = require('../models/Reservation');

// Add error handling for missing Stripe key
if (!process.env.STRIPE_SECRET_KEY) {
    console.error('Warning: STRIPE_SECRET_KEY is not set in environment variables');
}

const homeController = {
    async getHome(req, res) {
        try {
            const slides = await databaseOps.heroSlider.getAllSlides();

            // For initial page load, render with slides
            res.render('pages/main/home', {
                heroSlides: slides,
                layout: 'layouts/layout'
            });
        } catch (error) {
            console.error('Error in getHome:', error);
            // If there's an error, render with empty slides
            res.render('pages/main/home', {
                heroSlides: [],
                layout: 'layouts/layout'
            });
        }
    },

    async getMenuDemo(req, res) {
        try {
            // Fetch all menu items from database
            const menuItems = await databaseOps.menu.getAllMenuItems();

            // Group items by category
            const categorizedItems = menuItems.reduce((acc, item) => {
                if (!acc[item.category]) {
                    acc[item.category] = [];
                }
                acc[item.category].push(item);
                return acc;
            }, {});

            // Demo past orders data (replace with database data later)
            const pastOrders = [
                {
                    id: '1',
                    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                    items: [
                        { name: 'Signature Grilled Salmon', quantity: 1, price: 349 },
                        { name: 'Fresh Lemonade', quantity: 2, price: 49 }
                    ],
                    total: 447
                },
                {
                    id: '2',
                    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                    items: [
                        { name: 'Family Feast', quantity: 1, price: 399 },
                        { name: 'Chocolate Lava Cake', quantity: 1, price: 149 }
                    ],
                    total: 548
                },
                {
                    id: '3',
                    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                    items: [
                        { name: 'Truffle Carbonara', quantity: 2, price: 299 },
                        { name: 'Caesar Salad', quantity: 1, price: 299 },
                        { name: 'Iced Coffee', quantity: 2, price: 49 }
                    ],
                    total: 995
                }
            ];

            res.render('pages/main/menu', {
                menuItems: categorizedItems,
                pastOrders: pastOrders.slice(0, 5), // Only show last 5 orders
                layout: 'layouts/layout'
            });
        } catch (error) {
            console.error('Error in getMenuDemo:', error);
            res.render('pages/main/menu', {
                menuItems: {},
                pastOrders: [],
                layout: 'layouts/layout'
            });
        }
    },

    getAboutUs(req, res) {
        res.render('pages/main/about')
    },

    getOurChefs(req, res) {
        res.render('pages/main/chefs')
    },

    getContact(req, res) {
        res.render('pages/main/contact')
    },

    getReservation(req, res) {
        res.render('pages/main/reservation', {
            layout: 'layouts/layout'
        });
    },

    // Disable payment features
    async initiateCheckout(req, res) {
        return res.status(503).json({
            success: false,
            message: 'Payment system is temporarily disabled.'
        });
    },

    getSuccessPage(req, res) {
        res.render('pages/main/success', {
            layout: 'layouts/layout'
        });
    },

    async getOrderBySession(req, res) {
        try {
            const { sessionId } = req.params;

            // Retrieve the session from Stripe
            const session = await stripe.checkout.sessions.retrieve(sessionId);

            if (!session) {
                return res.status(404).json({
                    success: false,
                    message: 'Session not found'
                });
            }

            // Create order object from session metadata
            const order = {
                orderId: session.metadata.orderId,
                total: session.amount_total / 100, // Convert from cents
                status: 'confirmed', // Initial status after successful payment
                deliveryAddress: JSON.parse(session.metadata.deliveryAddress),
                phoneNumber: session.metadata.phoneNumber,
                items: session.line_items.data.map(item => ({
                    name: item.description,
                    quantity: item.quantity,
                    price: item.amount_total / 100
                }))
            };

            // TODO: Save order to database
            // For now, just return the order details
            return res.status(200).json({
                success: true,
                order
            });

        } catch (error) {
            console.error('Error retrieving order:', error);
            return res.status(500).json({
                success: false,
                message: 'Error retrieving order details'
            });
        }
    },

    /*============================= Real Database ============================= */
    async getAllSlides(req, res) {
        try {
            const slides = await databaseOps.heroSlider.getAllSlides();

            if (!slides || slides.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'No Hero slides found!'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Slides loaded successfully',
                slides
            });
        } catch (error) {
            console.error('Error in getAllSlides:', error);
            return res.status(500).json({
                success: false,
                message: 'Error fetching slides from database'
            });
        }
    },

    async getMenuItems(req, res) {
        try {
            const menuItems = await databaseOps.menu.getAllMenuItems();

            // Group items by category
            const categorizedItems = menuItems.reduce((acc, item) => {
                if (!acc[item.category]) {
                    acc[item.category] = [];
                }
                acc[item.category].push(item);
                return acc;
            }, {});

            return res.status(200).json({
                success: true,
                menuItems: categorizedItems
            });
        } catch (error) {
            console.error('Error in getMenuItems:', error);
            return res.status(500).json({
                success: false,
                message: 'Error fetching menu items'
            });
        }
    },

    // Create a reservation
    async createReservation(req, res) {
        try {
            const { tableNumber, date, time, name, phone } = req.body;

            // Validate required fields
            if (!tableNumber || !date || !time || !name || !phone) {
                return res.status(400).json({
                    success: false,
                    message: 'All fields are required'
                });
            }

            // Check if table is already reserved for the given date and time
            const existingReservation = await Reservation.findOne({
                tableNumber,
                date,
                time,
                status: { $ne: 'cancelled' }
            });

            if (existingReservation) {
                return res.status(400).json({
                    success: false,
                    message: 'This table is already reserved for the selected date and time'
                });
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
                success: true,
                message: 'Reservation created successfully',
                reservation
            });
        } catch (error) {
            console.error('Error creating reservation:', error);
            res.status(500).json({
                success: false,
                message: 'An error occurred while creating the reservation'
            });
        }
    },

    // Get reservations for a date
    async getReservationsByDate(req, res) {
        try {
            const { date } = req.query;
            if (!date) return res.status(400).json({ success: false, message: 'Date is required' });
            const reservations = await Reservation.find({ date });
            return res.status(200).json({ success: true, reservations });
        } catch (error) {
            console.error('Error fetching reservations:', error);
            return res.status(500).json({ success: false, message: 'Error fetching reservations' });
        }
    },

    // Check if a table is reserved for a date/time
    async checkTableReservation(req, res) {
        try {
            const { tableNumber, date, time } = req.query;
            if (!tableNumber || !date || !time) return res.status(400).json({ success: false, message: 'Missing parameters' });
            const reservation = await Reservation.findOne({ tableNumber, date, time });
            if (reservation) {
                return res.status(200).json({ reserved: true, status: reservation.status });
            } else {
                return res.status(200).json({ reserved: false });
            }
        } catch (error) {
            console.error('Error checking table reservation:', error);
            return res.status(500).json({ success: false, message: 'Error checking reservation' });
        }
    }
}

module.exports = homeController;