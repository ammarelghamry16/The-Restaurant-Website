const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        unique: true,
        enum: ['address', 'phone', 'email', 'hours']
    },
    value: {
        type: String,
        required: true,
        trim: true
    }
}, {
    timestamps: true
});

// Add a pre-save middleware to format hours
settingsSchema.pre('save', function(next) {
    if (this.type === 'hours') {
        // Ensure hours are in the format "HH:MM AM/PM-HH:MM AM/PM"
        const hours = this.value.split('-');
        if (hours.length === 2) {
            const [from, to] = hours;
            // Format each time part with AM/PM
            const formatTime = (time) => {
                const [hours, minutes] = time.trim().split(':');
                const hour = parseInt(hours);
                const ampm = hour >= 12 ? 'PM' : 'AM';
                const hour12 = hour % 12 || 12;
                return `${hour12}:${minutes.padStart(2, '0')} ${ampm}`;
            };
            this.value = `${formatTime(from)}-${formatTime(to)}`;
        }
    }
    next();
});

module.exports = mongoose.model('Settings', settingsSchema); 