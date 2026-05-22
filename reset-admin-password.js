require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/Grilli-ss';

async function resetAdminPassword() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully!');

        // Get the users collection directly
        const db = mongoose.connection.db;
        const usersCollection = db.collection('users');

        // Hash the new password
        const newPassword = 'admin123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update admin user password
        const result = await usersCollection.updateOne(
            { email: 'admin@gmail.com' },
            { $set: { password: hashedPassword } }
        );

        if (result.matchedCount === 0) {
            console.log('❌ Admin user not found!');
        } else {
            console.log('✅ Admin password reset successfully!');
            console.log('\n📝 Admin Login Credentials:');
            console.log('Email: admin@gmail.com');
            console.log('Password: admin123');
        }

        // Also reset a customer password for testing
        const customerPassword = 'user123';
        const customerHashedPassword = await bcrypt.hash(customerPassword, salt);

        const customerResult = await usersCollection.updateOne(
            { email: 'aa@gmail.com' },
            { $set: { password: customerHashedPassword } }
        );

        if (customerResult.matchedCount > 0) {
            console.log('\n✅ Customer password reset successfully!');
            console.log('\n📝 Customer Login Credentials:');
            console.log('Email: aa@gmail.com');
            console.log('Password: user123');
        }

    } catch (error) {
        console.error('Error resetting password:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\nDatabase connection closed.');
    }
}

// Run the reset function
resetAdminPassword();
