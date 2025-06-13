const mongoose = require('mongoose');

// Schema for past order items - only essential info for reordering
const pastOrderItemSchema = new mongoose.Schema({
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
        default: 'Regular'
    },
    extras: [{
        name: {
            type: String,
            required: true
        }
    }]
});

// Main PastOrder schema
const pastOrderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    email: {
        type: String,
        required: true
    },
    items: [pastOrderItemSchema],
    orderDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    collection: 'pastOrders'
});

// Add indexes for better query performance
pastOrderSchema.index({ user: 1, orderDate: -1 });
pastOrderSchema.index({ email: 1, orderDate: -1 });

// Method to convert past order to cart items
pastOrderSchema.methods.toCartItems = async function () {
    const populatedOrder = await this.populate('items.menuItem');
    return populatedOrder.items.map(item => ({
        id: item.menuItem._id,
        name: item.menuItem.name,
        quantity: item.quantity,
        size: item.size,
        extras: item.extras
    }));
};

const PastOrder = mongoose.model('PastOrder', pastOrderSchema);

module.exports = PastOrder; 