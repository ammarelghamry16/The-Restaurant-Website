require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Import models
const MenuItem = require('./src/models/MenuItem');
const User = require('./src/models/User');
const PastOrder = require('./src/models/PastOrder');
const HeroSlide = require('./src/models/HeroSlide');
const FAQ = require('./src/models/FAQ');
const Settings = require('./src/models/Settings');
const Table = require('./src/models/Table');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/Grilli-ss';

async function seedDatabase() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully!');

        // Clear existing data
        console.log('\nClearing existing data...');
        await MenuItem.deleteMany({});
        await User.deleteMany({});
        await PastOrder.deleteMany({});
        await HeroSlide.deleteMany({});
        await FAQ.deleteMany({});
        await Settings.deleteMany({});
        await Table.deleteMany({});
        console.log('Existing data cleared!');

        // Helper function to convert MongoDB extended JSON to regular objects
        const convertExtendedJSON = (obj) => {
            if (Array.isArray(obj)) {
                return obj.map(item => convertExtendedJSON(item));
            }
            if (obj && typeof obj === 'object') {
                if (obj.$oid) {
                    return new mongoose.Types.ObjectId(obj.$oid);
                }
                if (obj.$date) {
                    return new Date(obj.$date);
                }
                const converted = {};
                for (const key in obj) {
                    converted[key] = convertExtendedJSON(obj[key]);
                }
                return converted;
            }
            return obj;
        };

        // Seed Menu Items
        console.log('\nSeeding menu items...');
        const menuItemsRaw = JSON.parse(
            fs.readFileSync(path.join(__dirname, 'src/data/Grilli\'ss.menuitems.json'), 'utf8')
        );
        const menuItemsData = convertExtendedJSON(menuItemsRaw);
        await MenuItem.insertMany(menuItemsData);
        console.log(`✓ ${menuItemsData.length} menu items added`);

        // Seed Users (without re-hashing passwords as they're already hashed)
        console.log('\nSeeding users...');
        const usersRaw = JSON.parse(
            fs.readFileSync(path.join(__dirname, 'src/data/Grilli\'ss.users.json'), 'utf8')
        );
        const usersData = convertExtendedJSON(usersRaw);
        // Insert users without triggering pre-save hook
        for (const userData of usersData) {
            await User.collection.insertOne(userData);
        }
        console.log(`✓ ${usersData.length} users added`);

        // Seed Past Orders
        console.log('\nSeeding past orders...');
        const pastOrdersRaw = JSON.parse(
            fs.readFileSync(path.join(__dirname, 'src/data/Grilli\'ss.pastOrders.json'), 'utf8')
        );
        const pastOrdersData = convertExtendedJSON(pastOrdersRaw);
        await PastOrder.insertMany(pastOrdersData);
        console.log(`✓ ${pastOrdersData.length} past orders added`);

        // Seed Hero Slides
        console.log('\nSeeding hero slides...');
        const heroSlides = [
            {
                imagePath: '/images/hero-slides/hero-slider-1.jpg',
                subtitle: 'Tradational & Hygine',
                title: 'For the love of delicious food',
                description: 'Come with family & feel the joy of mouthwatering food'
            },
            {
                imagePath: '/images/hero-slides/hero-slider-2.jpg',
                subtitle: 'delightful experience',
                title: 'Flavors Inspired by the Seasons',
                description: 'Come with family & feel the joy of mouthwatering food'
            },
            {
                imagePath: '/images/hero-slides/hero-slider-3.jpg',
                subtitle: 'amazing & delicious',
                title: 'Where every flavor tells a story',
                description: 'Come with family & feel the joy of mouthwatering food'
            }
        ];
        await HeroSlide.insertMany(heroSlides);
        console.log(`✓ ${heroSlides.length} hero slides added`);

        // Seed FAQs
        console.log('\nSeeding FAQs...');
        const faqs = [
            {
                type: 'hours',
                question: 'What are your opening hours?',
                answer: 'We are open Monday to Sunday from 11:00 AM to 11:00 PM. Kitchen closes at 10:30 PM.'
            },
            {
                type: 'reservation',
                question: 'Do you accept reservations?',
                answer: 'Yes! We highly recommend making a reservation, especially for dinner and weekends. You can book online or call us directly.'
            },
            {
                type: 'vegetarian',
                question: 'Do you offer vegetarian or vegan options?',
                answer: 'Absolutely! We have a variety of vegetarian and vegan dishes. Please check our menu or ask your server for recommendations.'
            },
            {
                type: 'parking',
                question: 'Is parking available?',
                answer: 'Yes, we have complimentary parking available for our guests in the adjacent parking lot.'
            },
            {
                type: 'catering',
                question: 'Do you cater for events?',
                answer: 'Yes, we offer catering services for events of all sizes. Please contact us for more information and custom menu options.'
            }
        ];
        await FAQ.insertMany(faqs);
        console.log(`✓ ${faqs.length} FAQs added`);

        // Seed Settings
        console.log('\nSeeding restaurant settings...');
        const settings = [
            {
                type: 'address',
                value: '123 Restaurant Street, Cairo, Egypt'
            },
            {
                type: 'phone',
                value: '+20 123 456 7890'
            },
            {
                type: 'email',
                value: 'info@grilli.com'
            },
            {
                type: 'hours',
                value: '11:00-23:00'
            }
        ];
        await Settings.insertMany(settings);
        console.log(`✓ ${settings.length} settings added`);

        // Seed Tables
        console.log('\nSeeding tables...');
        const tables = [];
        for (let i = 1; i <= 20; i++) {
            tables.push({
                number: i,
                capacity: i <= 10 ? 2 : i <= 15 ? 4 : 6,
                status: 'available',
                location: i <= 10 ? 'indoor' : 'outdoor'
            });
        }
        await Table.insertMany(tables);
        console.log(`✓ ${tables.length} tables added`);

        console.log('\n✅ Database seeded successfully!');
        console.log('\nSummary:');
        console.log(`- Menu Items: ${menuItemsData.length}`);
        console.log(`- Users: ${usersData.length}`);
        console.log(`- Past Orders: ${pastOrdersData.length}`);
        console.log(`- Hero Slides: ${heroSlides.length}`);
        console.log(`- FAQs: ${faqs.length}`);
        console.log(`- Settings: ${settings.length}`);
        console.log(`- Tables: ${tables.length}`);

        console.log('\n📝 Login Credentials:');
        console.log('Admin: admin@gmail.com / password: admin123 (or check original data)');
        console.log('User: aa@gmail.com / password: user123 (or check original data)');

    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\nDatabase connection closed.');
    }
}

// Run the seed function
seedDatabase();
