const databaseOps = require('../services/databaseOps');
// Stripe is optional: without a key the site still runs, only online payment is disabled
const stripe = process.env.STRIPE_SECRET_KEY ? require('stripe')(process.env.STRIPE_SECRET_KEY) : null;
const Reservation = require('../models/Reservation');
const FAQ = require('../models/FAQ');
const Comment = require('../models/Comment');
const Settings = require('../models/Settings');
const liveTrackingController = require('./liveTrackingController');
const { v4: uuidv4 } = require('uuid');

// Add error handling for missing Stripe key
if (!process.env.STRIPE_SECRET_KEY) {
    console.error('Warning: STRIPE_SECRET_KEY is not set in environment variables');
}

// Helper function to get settings
async function getSettings() {
    try {
        const settings = await Settings.find();
        const settingsMap = {};
        settings.forEach(setting => {
            settingsMap[setting.type] = setting.value;
        });

        // Default values if not found in database
        const defaultSettings = {
            address: '123 Restaurant St, Delicious City, London 9578, UK',
            phone: '+88-123-123456',
            email: 'contact@grillie.com',
            hours: '11:00-22:00'
        };

        // Merge database settings with defaults
        const mergedSettings = { ...defaultSettings, ...settingsMap };

        // Ensure hours are properly formatted
        if (mergedSettings.hours) {
            const [from, to] = mergedSettings.hours.split('-');
            if (from && to) {
                const formatTime = (time) => {
                    const [h, m] = time.trim().split(':');
                    return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
                };
                mergedSettings.hours = `${formatTime(from)}-${formatTime(to)}`;
            }
        }

        return mergedSettings;
    } catch (error) {
        console.error('Error fetching settings:', error);
        return {
            address: '123 Restaurant St, Delicious City, London 9578, UK',
            phone: '+88-123-123456',
            email: 'contact@grillie.com',
            hours: '11:00-22:00'
        };
    }
}

const homeController = {
    async getHome(req, res) {
        try {
            const slides = await databaseOps.heroSlider.getAllSlides();
            const settings = await getSettings();

            // For initial page load, render with slides
            res.render('pages/main/home', {
                heroSlides: slides,
                settings,
                layout: 'layouts/layout'
            });
        } catch (error) {
            console.error('Error in getHome:', error);
            // If there's an error, render with empty slides
            res.render('pages/main/home', {
                heroSlides: [],
                settings: await getSettings(),
                layout: 'layouts/layout'
            });
        }
    },

    async getMenu(req, res) {
        try {
            // Fetch all menu items from database
            const menuItems = await databaseOps.menu.getAllMenuItems();
            const settings = await getSettings();

            // Group items by category
            const categorizedItems = menuItems.reduce((acc, item) => {
                if (!acc[item.category]) {
                    acc[item.category] = [];
                }
                acc[item.category].push(item);
                return acc;
            }, {});

            // Get past orders if user is logged in
            let pastOrders = [];
            if (req.user) {
                console.log('User is logged in:', req.user);
                try {
                    console.log('Fetching orders for email:', req.user.email);
                    pastOrders = await databaseOps.orders.getOrdersByEmail(req.user.email);
                    console.log('Raw past orders from database:', JSON.stringify(pastOrders, null, 2));
                    // Calculate prices for all items first
                    pastOrders = pastOrders.map(order => {
                        let total = 0;
                        const orderObj = order.toObject();

                        // Calculate prices for all items first
                        const modifiedItems = orderObj.items.map(orderItem => {
                            // Skip items with missing menuItem
                            if (!orderItem.menuItem || !orderItem.menuItem._id) {
                                console.log('Skipping item with missing menuItem:', orderItem);
                                return null;
                            }

                            // Find the matching menu item from current menu
                            const menuItem = Object.values(categorizedItems).flat().find(
                                item => item._id.toString() === orderItem.menuItem._id.toString()
                            );

                            if (menuItem) {
                                // Calculate base price from current menu
                                let itemTotal = menuItem.basePrice;

                                // Add size price if applicable
                                if (orderItem.size === 'Large' && menuItem.sizes) {
                                    const sizeOption = menuItem.sizes.find(s => s.name === 'Large');
                                    if (sizeOption) {
                                        itemTotal += sizeOption.price;
                                    }
                                }

                                // Add extras prices from current menu
                                const extrasWithPrices = [];
                                if (orderItem.extras && menuItem.extras) {
                                    orderItem.extras.forEach(extra => {
                                        const extraOption = menuItem.extras.find(e => e.name === extra.name);
                                        if (extraOption) {
                                            itemTotal += extraOption.price;
                                            extrasWithPrices.push({
                                                name: extra.name,
                                                price: extraOption.price
                                            });
                                        }
                                    });
                                }

                                // Calculate total for this item (price * quantity)
                                const itemTotalWithQuantity = itemTotal * orderItem.quantity;

                                // Add to order total
                                total += itemTotalWithQuantity;

                                // Return item with its individual price and total
                                const modifiedItem = {
                                    ...orderItem,
                                    price: itemTotal,
                                    itemTotal: itemTotalWithQuantity,
                                    extras: extrasWithPrices
                                };
                                return modifiedItem;
                            }
                            console.log('Menu item not found for order item:', orderItem);
                            return null;
                        }).filter(item => item !== null); // Remove null items

                        // Calculate totalAmount (total + delivery fee)
                        const totalAmount = total;

                        // Return order with calculated prices
                        const finalOrder = {
                            ...orderObj,
                            items: modifiedItems,
                            total,
                            totalAmount
                        };
                        return finalOrder;
                    });
                } catch (error) {
                    console.error('Error fetching past orders:', error);
                    pastOrders = [];
                }
            }

            res.render('pages/main/menu', {
                menuItems: categorizedItems,
                pastOrders: pastOrders.map(order => ({
                    ...order,
                    items: order.items.map(item => ({
                        name: item.menuItem.name,
                        price: item.price,
                        extras: item.extras,
                        quantity: item.quantity,
                        size: item.size
                    }))
                })),
                settings,
                layout: 'layouts/layout'
            });
            console.log('Past Orders being sent to template:', JSON.stringify(pastOrders.map(order => ({
                items: order.items.map(item => ({
                    name: item.menuItem.name,
                    price: item.price,
                    extras: item.extras,
                    quantity: item.quantity,
                    size: item.size
                })),
                total: order.total,
                totalAmount: order.totalAmount
            })), null, 2));
        } catch (error) {
            console.error('Error in getMenu:', error);
            res.render('pages/main/menu', {
                menuItems: {},
                pastOrders: [],
                settings: await getSettings(),
                layout: 'layouts/layout'
            });
        }
    },

    getAboutPage: async function (req, res) {
        try {
            const faqs = await FAQ.find();
            const faqMap = {};
            faqs.forEach(faq => {
                faqMap[faq.type] = faq;
            });

            // Default FAQs if not found in database
            const defaultFAQs = [
                {
                    type: 'hours',
                    question: 'What are your operating hours?',
                    answer: 'We are open from 11:00 AM to 10:00 PM daily.'
                },
                {
                    type: 'vegetarian',
                    question: 'Do you offer vegetarian options?',
                    answer: 'Yes, we have a variety of vegetarian and vegan options available.'
                },
                {
                    type: 'reservation',
                    question: 'How can I make a reservation?',
                    answer: 'While walk-ins are welcome, we recommend making a reservation for larger groups.'
                },
                {
                    type: 'catering',
                    question: 'Do you offer catering services?',
                    answer: 'Yes, we provide catering services for events of all sizes. Please contact us for more information.'
                },
                {
                    type: 'parking',
                    question: 'Is parking available?',
                    answer: 'Yes, we have complimentary valet parking available for our guests.'
                }
            ];

            // Merge database FAQs with defaults
            const finalFAQs = defaultFAQs.map(defaultFaq => {
                return faqMap[defaultFaq.type] || defaultFaq;
            });

            const settings = await getSettings();

            res.render('pages/main/about', {
                faqs: finalFAQs,
                settings,
                layout: 'layouts/layout'
            });
        } catch (error) {
            console.error('Error in getAboutPage:', error);
            res.render('pages/main/about', {
                faqs: [],
                settings: await getSettings(),
                layout: 'layouts/layout'
            });
        }
    },

    getOurChefs: async function (req, res) {
        try {
            const settings = await getSettings();
            res.render('pages/main/chefs', {
                settings,
                layout: 'layouts/layout'
            });
        } catch (error) {
            console.error('Error in getOurChefs:', error);
            res.render('pages/main/chefs', {
                settings: await getSettings(),
                layout: 'layouts/layout'
            });
        }
    },

    getContactPage: async function (req, res) {
        try {
            const settings = await getSettings();
            res.render('pages/main/contact', {
                settings,
                layout: 'layouts/layout'
            });
        } catch (error) {
            console.error('Error in getContactPage:', error);
            res.render('pages/main/contact', {
                settings: await getSettings(),
                layout: 'layouts/layout'
            });
        }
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

            // Generate 8-character order ID
            const orderId = uuidv4().substring(0, 8);

            // Create order object
            const order = {
                orderId, // Add the generated order ID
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
                    // Create description with size and extras
                    let description = [];
                    if (item.size && item.size !== 'Regular') {
                        description.push(`Size: ${item.size}`);
                    }
                    if (item.extras && item.extras.length > 0) {
                        description.push(`Extras: ${item.extras.map(extra => extra.name).join(', ')}`);
                    }

                    const lineItem = {
                        price_data: {
                            currency: 'egp',
                            product_data: {
                                name: item.name,
                                description: description.length > 0 ? description.join('\n') : undefined,
                            },
                            unit_amount: Math.round(item.price * 100), // Convert to cents and ensure integer
                        },
                        quantity: item.quantity,
                    };
                    return lineItem;
                });

                // Create order object with necessary data for success page
                const orderData = {
                    items: items.map(item => ({
                        menuItemId: item.id,
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        size: item.size,
                        extras: item.extras || []
                    })),
                    total,
                    deliveryAddress,
                    phoneNumber,
                    status: 'confirmed'
                };

                // Create Stripe checkout session
                const session = await stripe.checkout.sessions.create({
                    payment_method_types: ['card'],
                    line_items: lineItems,
                    mode: 'payment',
                    success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}&order_data=${encodeURIComponent(JSON.stringify(orderData))}`,
                    cancel_url: `${process.env.CLIENT_URL}/menu`,
                    customer_email: req.user.email,
                    metadata: {
                        userId,
                        deliveryAddress: JSON.stringify(deliveryAddress),
                        phoneNumber
                    }
                });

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

            if (!stripe) {
                return res.status(503).json({ success: false, message: 'Payment system is not configured' });
            }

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

    async saveOrder(req, res) {
        try {
            const orderData = req.body;

            // Validate required fields
            if (!orderData.user || !orderData.email || !orderData.items || !Array.isArray(orderData.items)) {
                return res.status(400).json({
                    success: false,
                    message: 'Missing required order data'
                });
            }

            // Validate each item in the order
            for (const item of orderData.items) {
                if (!item.menuItem || !item.quantity || item.quantity < 1) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid item data in order'
                    });
                }
            }

            // Save order to database
            const savedOrder = await databaseOps.orders.createOrder(orderData);

            return res.status(200).json({
                success: true,
                message: 'Order saved successfully',
                order: savedOrder
            });

        } catch (error) {
            console.error('Error saving order:', error);
            return res.status(500).json({
                success: false,
                message: 'Error saving order',
                error: error.message
            });
        }
    },

    getReservation(req, res) {
        res.render('pages/main/reservation', {
            layout: 'layouts/layout'
        });
    },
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
    },

    async checkActiveOrder(req, res) {
        try {
            const userId = req.user.id;

            // Find the most recent active order for the user
            const activeOrder = await databaseOps.orders.getActiveOrder(userId);

            if (activeOrder) {
                res.json({
                    hasActiveOrder: true,
                    orderId: activeOrder._id
                });
            } else {
                res.json({
                    hasActiveOrder: false
                });
            }
        } catch (error) {
            console.error('Error checking active order:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to check active order'
            });
        }
    },

    async getTrackOrder(req, res) {
        try {
            const userId = req.user.id;
            const activeOrder = await databaseOps.orders.getActiveOrder(userId);

            if (!activeOrder) {
                return res.redirect('/menu');
            }

            // Calculate estimated delivery time if not set
            if (!activeOrder.estimatedDeliveryTime) {
                const estimatedTime = new Date();
                estimatedTime.setMinutes(estimatedTime.getMinutes() + 45); // Default 45 minutes
                activeOrder.estimatedDeliveryTime = estimatedTime.toLocaleTimeString();
            }

            res.render('pages/main/track-order', {
                order: activeOrder,
                layout: 'layouts/layout'
            });
        } catch (error) {
            console.error('Error in getTrackOrder:', error);
            res.redirect('/menu');
        }
    },

    async createTrackingOrder(req, res) {
        try {
            const { userId, items, total, status, deliveryAddress, phoneNumber, orderDate } = req.body;

            // Create tracking order using liveTrackingController
            const trackingOrder = {
                userId,
                items,
                total,
                status: status || 'received',
                deliveryAddress,
                phoneNumber,
                orderDate: orderDate || new Date()
            };

            const result = await liveTrackingController.createOrderTracking({
                ...req,
                body: trackingOrder
            });

            res.json(result);
        } catch (error) {
            console.error('Error creating tracking order:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to create tracking order'
            });
        }
    },

    async submitComment(req, res) {
        try {
            const { username, email, comment } = req.body;

            const newComment = await Comment.create({
                username,
                email,
                comment,
                status: 'pending'
            });

            res.json({
                success: true,
                message: 'Comment submitted successfully and awaiting moderation',
                comment: newComment
            });
        } catch (error) {
            console.error('Error submitting comment:', error);
            res.status(500).json({
                success: false,
                message: 'Error submitting comment',
                error: error.message
            });
        }
    },

    async getComments(req, res) {
        try {
            const comments = await Comment.find({ status: 'approved' })
                .sort({ createdAt: -1 });
            res.json(comments);
        } catch (error) {
            console.error('Error fetching comments:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching comments',
                error: error.message
            });
        }
    }
}

module.exports = homeController;