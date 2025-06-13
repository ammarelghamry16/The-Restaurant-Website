const mongoose = require('mongoose');

// Schema for order items
const orderItemSchema = new mongoose.Schema({
    menuItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenuItem',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    size: {
        type: String,
        enum: ['Regular', 'Large'],
        required: true
    },
    extras: [{
        name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true
        }
    }],
    price: {
        type: Number,
        required: true
    },
    notes: {
        type: String,
        default: ''
    }
});

// Schema for delivery address
const deliveryAddressSchema = new mongoose.Schema({
    street: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    },
    zipCode: {
        type: String,
        required: true
    }
});

// Main Order schema
const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    email: {
        type: String,
        required: true
    },
    items: [orderItemSchema],
    totalAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
        default: 'pending'
    },
    deliveryAddress: {
        type: deliveryAddressSchema,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ['card', 'cash'],
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending'
    },
    estimatedDeliveryTime: {
        type: Date
    },
    actualDeliveryTime: {
        type: Date
    },
    preparationTime: {
        type: Number, // in minutes
        default: 0
    },
    deliveryNotes: {
        type: String
    },
    stripeSessionId: {
        type: String
    },
    stripePaymentIntentId: {
        type: String
    },
    orderDate: {
        type: Date,
        default: Date.now
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true, // Adds createdAt and updatedAt fields
    collection: 'orders'
});

// Add indexes for better query performance
orderSchema.index({ user: 1, orderDate: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ stripeSessionId: 1 });

// Method to calculate estimated delivery time
orderSchema.methods.calculateEstimatedDeliveryTime = function () {
    const baseTime = new Date();
    baseTime.setMinutes(baseTime.getMinutes() + this.preparationTime + 30); // 30 minutes for delivery
    this.estimatedDeliveryTime = baseTime;
    return this.estimatedDeliveryTime;
};

// Method to mark order as delivered
orderSchema.methods.markAsDelivered = function () {
    this.status = 'delivered';
    this.actualDeliveryTime = new Date();
    return this.save();
};

// Method to update order status
orderSchema.methods.updateStatus = function (newStatus) {
    this.status = newStatus;
    return this.save();
};

const Order = mongoose.model('Order', orderSchema);

module.exports = Order; 