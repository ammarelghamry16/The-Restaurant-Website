const mongoose = require('mongoose');

const heroSliderSchema = new mongoose.Schema({
    imagePath: {
        type: String,
        required: true
    },
    subtitle: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    }
}, {
    timestamps: true, // Adds createdAt and updatedAt fields
    collection: 'hero-slider'
});

module.exports = mongoose.model('HeroSlide', heroSliderSchema); 