const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        unique: true,
        enum: ['hours', 'vegetarian', 'reservation', 'catering', 'parking']
    },
    question: {
        type: String,
        required: true,
        trim: true
    },
    answer: {
        type: String,
        required: true,
        trim: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('FAQ', faqSchema); 