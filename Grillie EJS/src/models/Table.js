const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
    number: {
        type: Number,
        required: true,
        unique: true
    },
    capacity: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['available', 'reserved', 'pending'],
        default: 'available'
    },
    location: {
        type: String,
        enum: ['indoor', 'outdoor'],
        required: true
    }
}, {
    timestamps: true
});

// Create indexes for better query performance
tableSchema.index({ number: 1 });
tableSchema.index({ status: 1 });

const Table = mongoose.model('Table', tableSchema);

module.exports = Table; 