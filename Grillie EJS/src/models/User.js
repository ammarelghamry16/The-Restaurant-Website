const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
        minlength: [2, 'First name must be at least 2 characters long']
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
        minlength: [2, 'Last name must be at least 2 characters long']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long']
    },
    isActive: {
        type: Boolean,
        default: true // Users are active by default
    },
    phoneNumber: {
        type: String,
        trim: true,
        default: '',
        validate: {
            validator: function (v) {
                // If empty string, it's valid
                if (v === '') return true;

                // Remove any spaces, dashes, or parentheses
                const cleanNumber = v.replace(/[\s\-\(\)]/g, '');

                // Check if number starts with +20
                if (cleanNumber.startsWith('+20')) {
                    // Remove +20 to check the rest of the number
                    const numberWithoutPrefix = cleanNumber.substring(3);
                    // Check if the number starts with 10, 11, 12, or 15
                    const validPrefixes = ['10', '11', '12', '15'];
                    const prefix = numberWithoutPrefix.substring(0, 2);
                    if (!validPrefixes.includes(prefix)) return false;
                    // Check if the remaining part is 8 digits
                    const remainingDigits = numberWithoutPrefix.substring(2);
                    return remainingDigits.length === 8 && /^\d+$/.test(remainingDigits);
                } else {
                    // Check if the number starts with 010, 011, 012, or 015
                    const validPrefixes = ['010', '011', '012', '015'];
                    const prefix = cleanNumber.substring(0, 3);
                    if (!validPrefixes.includes(prefix)) return false;
                    // Check if the remaining part is 8 digits
                    const remainingDigits = cleanNumber.substring(3);
                    return remainingDigits.length === 8 && /^\d+$/.test(remainingDigits);
                }
            },
            message: 'Please enter a valid Egyptian phone number (e.g., +2010XXXXXXXX or 010XXXXXXXX)'
        }
    },
    address: {
        street: {
            type: String,
            trim: true,
            default: ''
        },
        city: {
            type: String,
            trim: true,
            default: ''
        },
        state: {
            type: String,
            trim: true,
            default: ''
        },
        zipCode: {
            type: String,
            trim: true,
            default: '',
            validate: {
                validator: function (v) {
                    // If empty string or null/undefined, it's valid
                    if (!v || v === '') return true;
                    // Otherwise validate the format
                    return /^\d{5,7}$/.test(v);
                },
                message: 'Please enter a valid Egyptian postal code (5-7 digits)'
            }
        }
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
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
    collection: 'users',
    timestamps: true // This will automatically update the updatedAt field
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw error;
    }
};

const User = mongoose.model('User', userSchema);

module.exports = User; 