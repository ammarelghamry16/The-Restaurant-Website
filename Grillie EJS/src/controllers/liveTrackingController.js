const Order = require('../models/Order');

// WebSocket event handlers
const handleNewOrder = (io, order) => {
    // Only emit to admin panel about new order
    io.to('admin').emit('newOrder', {
        _id: order._id,
        status: order.status,
        items: order.items,
        total: order.total,
        deliveryAddress: order.deliveryAddress,
        phoneNumber: order.phoneNumber,
        orderDate: order.orderDate
    });
};

const handleStatusUpdate = (io, order) => {
    // Emit to specific user's room
    io.to(`user_${order.userId}`).emit('orderStatusUpdated', {
        _id: order._id,
        status: order.status
    });
};

// Controller functions
exports.createOrderTracking = async (req, res) => {
    try {
        const orderData = req.body;
        console.log('Received order data:', orderData);

        // Validate required fields
        if (!orderData.userId || !orderData.items || !orderData.total) {
            return res.status(400).json({
                success: false,
                error: 'Missing required order data'
            });
        }

        // Create new order with default status
        const order = new Order({
            userId: orderData.userId,
            items: orderData.items,
            total: orderData.total,
            status: 'received',
            deliveryAddress: orderData.deliveryAddress || {},
            phoneNumber: orderData.phoneNumber || '',
            orderDate: new Date()
        });

        // Save the order
        const savedOrder = await order.save();
        console.log('Saved order:', savedOrder);

        // Get io instance from app
        const io = req.app.get('io');

        // Handle new order event - notify admin only
        handleNewOrder(io, savedOrder);

        res.status(201).json({
            success: true,
            order: savedOrder
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            details: error.message
        });
    }
};

exports.getOrderTracking = async (req, res) => {
    try {
        const { _id } = req.params;
        const order = await Order.findById(_id)
            .populate('items.menuItem');

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        console.error('Error fetching order tracking:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { _id, newStatus } = req.body;
        const validStatuses = ['received', 'preparing', 'cooking', 'ready', 'delivering', 'delivered'];

        if (!validStatuses.includes(newStatus)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid status'
            });
        }

        const order = await Order.findByIdAndUpdate(
            _id,
            {
                status: newStatus,
                updatedAt: new Date()
            },
            { new: true }
        ).populate('items.menuItem');

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        // Get io instance from app
        const io = req.app.get('io');

        // Handle status update event - notify user only
        handleStatusUpdate(io, order);

        res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
};

exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('items.menuItem')
            .sort({ createdAt: -1 });

        if (!orders || orders.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No orders found'
            });
        }

        res.status(200).json({
            success: true,
            orders
        });
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
};

// WebSocket connection handler
exports.handleConnection = (socket, io) => {
    // Join user's room for private messages
    socket.on('joinUserRoom', (userId) => {
        socket.join(`user_${userId}`);
        console.log(`User ${userId} joined their room`);
    });

    // Join admin room
    socket.on('joinAdminRoom', () => {
        socket.join('admin');
        console.log('Admin joined admin room');
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
};