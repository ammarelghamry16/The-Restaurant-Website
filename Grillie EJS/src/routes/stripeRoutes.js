// const express = require('express');
// const router = express.Router();
// const stripe = require('stripe')('sk_test_51RXJ5hCKIqDXwQF0M4548vT9F7IPTdn3yC9NmCGab2Rm9MeJ2OnbG2tWO9N3lzhZ0h4t1WCwJEkiXFv2hC3qZgf600eErys5BY');

// router.post('/create-checkout-session', async (req, res) => {
//     try {
//         console.log('Received checkout request:', req.body);
//         const { items, total, customerName, customerEmail, deliveryAddress } = req.body;

//         if (!items || !Array.isArray(items) || items.length === 0) {
//             throw new Error('No items in cart');
//         }

//         if (!customerEmail) {
//             throw new Error('Customer email is required');
//         }

//         // Create line items from cart items
//         const lineItems = items.map(item => {
//             if (!item.name || !item.price || !item.quantity) {
//                 throw new Error('Invalid item data');
//             }
//             return {
//                 price_data: {
//                     currency: 'egp',
//                     product_data: {
//                         name: item.name,
//                         description: item.notes || 'Restaurant order item',
//                     },
//                     unit_amount: Math.round(item.price * 100), // Convert to cents and ensure it's an integer
//                 },
//                 quantity: item.quantity,
//             };
//         });

//         console.log('Creating Stripe session with line items:', lineItems);

//         const session = await stripe.checkout.sessions.create({
//             payment_method_types: ['card'],
//             mode: 'payment',
//             line_items: lineItems,
//             customer_email: customerEmail,
//             shipping_address_collection: {
//                 allowed_countries: ['EG'], // Add more countries as needed
//             },
//             metadata: {
//                 customerName: customerName || 'Guest',
//                 deliveryAddress: JSON.stringify(deliveryAddress || {}),
//             },
//             success_url: `${req.protocol}://${req.get('host')}/success`,
//             cancel_url: `${req.protocol}://${req.get('host')}/menu`,
//             payment_method_options: {
//                 card: {
//                     request_three_d_secure: 'automatic'
//                 }
//             }
//         });

//         console.log('Stripe session created successfully:', session.id);
//         res.json({ sessionId: session.id });
//     } catch (err) {
//         console.error('Stripe session creation error:', err);
//         res.status(500).json({
//             error: err.message,
//             details: err.stack
//         });
//     }
// });

// module.exports = router; 