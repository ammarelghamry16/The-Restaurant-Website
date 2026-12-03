// ==================== IMPORTS ====================
require('dotenv').config();
const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const axios = require('axios');

// ==================== APP SETUP ====================
const app = express();
// Behind a hosting proxy (Hugging Face / Render), so secure cookies work over HTTPS
app.set('trust proxy', 1);
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization']
    },
    transports: ['websocket', 'polling'],
    allowEIO3: true
});

app.set('io', io);

// ==================== MIDDLEWARE ====================
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// SESSIONS CONFIGS
app.use(session({
    secret: process.env.SESSION_SECRET || 'my-secret-key',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/Grilli-ss',
        collectionName: 'sessions',
        ttl: 24 * 60 * 60 // 24 hours in seconds
    }),
    cookie: {
        secure: process.env.NODE_ENV === 'production', // true in production
        httpOnly: true, // Prevents client-side access to the cookie
        maxAge: 1000 * 60 * 60 * 24, // 24 hours
        sameSite: 'lax', // Changed from 'strict' to 'lax'
        path: '/' // Cookie is available for all paths
    },
    name: 'sessionId', // Change default connect.sid to something less obvious
    rolling: true, // Refresh session on activity
    unset: 'destroy' // Remove session when unset
}));

// ==================== VIEW ENGINE SETUP ====================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/layout');
app.use(express.static(path.join(__dirname, 'public')));

// ==================== DATABASE CONNECTION ====================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/Grilli-ss';
mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log('Connected to MongoDB - Grilli\'ss Database');
        await seedMenuIfEmpty();
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
    });

// ==================== UTILITY FUNCTIONS ====================

// Fill empty collections with sample data so a fresh deployment isn't blank
async function seedIfEmpty(collectionName, fileName, addTimestamps = false) {
    try {
        const collection = mongoose.connection.collection(collectionName);
        if (await collection.countDocuments() > 0) return;
        const raw = fs.readFileSync(path.join(__dirname, 'src', 'data', fileName), 'utf8');
        let docs = mongoose.mongo.BSON.EJSON.parse(raw);
        if (addTimestamps) {
            const now = new Date();
            docs = docs.map(doc => ({ ...doc, createdAt: now, updatedAt: now }));
        }
        await collection.insertMany(docs);
        console.log(`Seeded ${docs.length} documents into ${collectionName}`);
    } catch (err) {
        console.error(`Seeding ${collectionName} skipped:`, err.message);
    }
}

// Default slides have fixed _ids, so several serverless instances starting
// at once can't insert them more than once
async function seedHeroSlides() {
    try {
        const slides = mongoose.connection.collection('hero-slider');
        const raw = fs.readFileSync(path.join(__dirname, 'src', 'data', "Grilli'ss.hero-slider.json"), 'utf8');
        const docs = mongoose.mongo.BSON.EJSON.parse(raw);
        const ids = docs.map(doc => doc._id);

        // Remove extra copies of the default slides left by older seeding without ids
        await slides.deleteMany({
            _id: { $nin: ids },
            $or: docs.map(doc => ({ imagePath: doc.imagePath, title: doc.title }))
        });

        if (await slides.countDocuments() > 0) return;
        const now = new Date();
        await slides.bulkWrite(docs.map(doc => ({
            updateOne: {
                filter: { _id: doc._id },
                update: { $setOnInsert: { ...doc, createdAt: now, updatedAt: now } },
                upsert: true
            }
        })), { ordered: false });
        console.log(`Seeded ${docs.length} hero slides`);
    } catch (err) {
        if (err.code !== 11000) console.error('Seeding hero slides skipped:', err.message);
    }
}

async function seedMenuIfEmpty() {
    await seedIfEmpty('menuitems', "Grilli'ss.menuitems.json");
    await seedHeroSlides();
}

const findAvailablePort = async (startPort) => {
    const net = require('net');
    return new Promise((resolve, reject) => {
        const server = net.createServer();
        server.unref();
        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                resolve(findAvailablePort(startPort + 1));
            } else {
                reject(err);
            }
        });
        server.listen(startPort, () => {
            server.close(() => {
                resolve(startPort);
            });
        });
    });
};

// ==================== ROUTES ====================
const adminRoutes = require('./src/routes/adminRoutes');
const homeRoutes = require('./src/routes/homeRoutes');

// Apply verifyToken middleware to admin routes
app.use('/admin', adminRoutes);
app.use('/', homeRoutes);

// ==================== ERROR HANDLING ====================
const { handle500, handle404 } = require('./src/middleware/ErrorHandler');
app.use(handle500);
app.use(handle404);

// ==================== SOCKET.IO SETUP ====================

io.on('connection', (socket) => {
    console.log(`New client connected: ${socket.id}`);

    // Join specific room
    socket.on('joinOrderRoom', (orderID) => {
        socket.join(orderID);
        console.log(`Socket ${socket.id} joined order room ${orderID}`);
    });

    // leave order room
    socket.on('leaveOrderRoom', (orderID) => {
        socket.leave(orderID);
        console.log(`Socket ${socket.id} left order room ${orderID}`);
    });

    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
})

//================= CHATBOT BACKEND ROUTE 3ASHAN BEKHOD MN PUBLIC OPEN AI EL RAD====================

// app.post('/api/chat', async (req, res) => {
//     const userMessage = req.body.message;

//     try {
//         const response = await axios.post(
//             'https://openrouter.ai/api/v1/chat/completions',
//             {
//                 model: 'mistralai/mistral-7b-instruct', // valid and free
//                 messages: [
//                     { role: 'system', content: 'You are a helpful restaurant assistant.' },
//                     { role: 'user', content: userMessage }
//                 ]
//             },
//             {
//                 headers: {
//                     'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
//                     'Content-Type': 'application/json',
//                     'HTTP-Referer': 'http://localhost:3001', // or your domain
//                     'X-Title': 'Grillie Chatbot'
//                 }
//             }
//         );

//         const botReply = response.data.choices[0].message.content;
//         res.json({ reply: botReply });

//     } catch (error) {
//         console.error('OpenRouter error:', error.response?.data || error.message);
//         res.status(500).json({ reply: 'There was an error. Please try again later.' });
//     }
// });
// ==================== SERVER STARTUP ====================
// On Vercel the platform runs the app per request, so we only open a port elsewhere
if (!process.env.VERCEL) {
    // Use the host's PORT if it sets one, otherwise find a free port starting at 3000
    const startServer = process.env.PORT
        ? Promise.resolve(Number(process.env.PORT))
        : findAvailablePort(3000);
    startServer
        .then(port => {
            server.listen(port, () => {
                console.log(`Server + SocketIO running on port ${port}`);
            });
        })
        .catch(err => {
            console.error('Failed to start server:', err);
        });
}

module.exports = app;