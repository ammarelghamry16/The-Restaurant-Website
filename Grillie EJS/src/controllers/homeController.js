const databaseOps = require('../services/databaseOps');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');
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

    async getMenu(req, res) {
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

            // Get past orders if user is logged in
            let pastOrders = [];
            if (req.user) {
                try {
                    // console.log(`getMenu(): req.user.email -> ${req.user.email}`);
                    pastOrders = await databaseOps.orders.getOrdersByEmail(req.user.email);
                    // Calculate prices for all items first
                    pastOrders = pastOrders.map(order => {
                        let total = 0;
                        const orderObj = order.toObject();

                        // Calculate prices for all items first
                        const modifiedItems = orderObj.items.map(orderItem => {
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
                            return orderItem;
                        });

                        // Calculate totalAmount (total + delivery fee)
                        const deliveryFee = 20;
                        const totalAmount = total + deliveryFee;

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
                    // Parse the notes to separate base item and extras
                    const notes = item.notes.split('\n');
                    const baseItem = notes[0];
                    const extras = notes[1] ? notes[1].replace('Extras: ', '') : '';

                    // Create description with size and extras
                    let description = [];
                    if (item.size && item.size !== 'Regular') {
                        description.push(`Size: ${item.size}`);
                    }
                    if (extras) {
                        description.push(extras);
                    }

                    const lineItem = {
                        price_data: {
                            currency: 'egp',
                            product_data: {
                                name: baseItem, // Use only the base item name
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
                        id: item.id, // Use the menu item ID from the cart
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        size: item.size,
                        notes: item.notes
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
                        orderId: orderData.orderId,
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
    }
}

module.exports = homeController;