const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    basePrice: {
        type: Number,
        required: true,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['starters', 'mains', 'desserts', 'drinks', 'combos', 'top']
    },
    image: {
        type: String,
        required: true
    },
    ingredients: [{
        type: String
    }],
    badges: [{
        type: String
    }],
    tags: [{
        type: String
    }],
    dietary: [{
        type: String
    }],
    specialOffer: {
        discount: {
            type: Number,
            min: 0,
            max: 100
        },
        validUntil: Date
    },
    sizes: [{
        name: String,
        price: Number
    }],
    extras: [{
        name: String,
        price: Number
    }],
    comboItems: [{
        name: String,
        quantity: Number,
        extras: [{
            name: String,
            price: Number
        }]
    }],
    rating: {
        average: {
            type: Number,
            min: 0,
            max: 5,
            default: 0
        },
        count: {
            type: Number,
            default: 0
        }
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true, // Adds createdAt and updatedAt fields
    collection: 'menuitems'
});

// Update the updatedAt timestamp before saving
menuItemSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

const MenuItem = mongoose.model('MenuItem', menuItemSchema);

module.exports = MenuItem; 