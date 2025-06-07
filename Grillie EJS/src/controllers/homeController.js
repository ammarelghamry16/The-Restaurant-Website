const databaseOps = require('../services/databaseOps');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');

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

    async initiateCheckout(req, res) {
        try {
            // Check if Stripe is properly configured
            if (!process.env.STRIPE_SECRET_KEY) {
                console.error('Stripe secret key is missing');
                return res.status(500).json({
                    success: false,
                    message: 'Payment system is not properly configured'
                });
            }

            const { items, total, deliveryAddress, phoneNumber } = req.body;
            const userId = req.user.id; // From auth middleware

            // Log request data for debugging
            console.log('Checkout request data:', {
                items,
                total,
                deliveryAddress,
                phoneNumber,
                userId
            });

            // Validate required fields
            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Cart items are required'
                });
            }

            if (!total || total <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid total amount'
                });
            }

            if (!deliveryAddress || !deliveryAddress.street || !deliveryAddress.city) {
                return res.status(400).json({
                    success: false,
                    message: 'Delivery address is required'
                });
            }

            if (!phoneNumber) {
                return res.status(400).json({
                    success: false,
                    message: 'Phone number is required'
                });
            }

            // Validate each item in the cart
            for (const item of items) {
                if (!item.name || !item.price || !item.quantity) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid item data in cart'
                    });
                }
            }

            // Create order object
            const order = {
                items,
                total,
                status: 'pending',
                userId,
                deliveryAddress,
                phoneNumber
            };

            try {
                // Prepare line items for Stripe
                const lineItems = items.map(item => {
                    const lineItem = {
                        price_data: {
                            currency: 'egp',
                            product_data: {
                                name: item.name,
                                description: item.notes || '',
                            },
                            unit_amount: Math.round(item.price * 100), // Convert to cents and ensure integer
                        },
                        quantity: item.quantity,
                    };
                    console.log('Stripe line item:', lineItem);
                    return lineItem;
                });

                console.log('Creating Stripe session with line items:', lineItems);

                // Create Stripe checkout session
                const session = await stripe.checkout.sessions.create({
                    payment_method_types: ['card'],
                    line_items: lineItems,
                    mode: 'payment',
                    success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
                    cancel_url: `${process.env.CLIENT_URL}/menu`,
                    customer_email: req.user.email,
                    metadata: {
                        userId,
                        orderId: Date.now().toString(), // Temporary order ID
                        deliveryAddress: JSON.stringify(deliveryAddress),
                        phoneNumber
                    }
                });

                console.log('Stripe session created successfully:', session.id);

                return res.status(200).json({
                    success: true,
                    message: 'Checkout session created successfully',
                    sessionId: session.id,
                    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
                });
            } catch (stripeError) {
                console.error('Stripe API Error Details:', {
                    message: stripeError.message,
                    type: stripeError.type,
                    code: stripeError.code,
                    decline_code: stripeError.decline_code,
                    raw: stripeError.raw
                });

                return res.status(500).json({
                    success: false,
                    message: 'Error creating payment session',
                    error: stripeError.message,
                    type: stripeError.type
                });
            }

        } catch (error) {
            console.error('Error in initiateCheckout:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing checkout',
                error: error.message
            });
        }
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
    }
}

module.exports = homeController;