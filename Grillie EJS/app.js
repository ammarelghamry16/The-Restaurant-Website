// ==================== IMPORTS ====================
require('dotenv').config();
const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const databaseOps = require('./src/services/databaseOps');
const cors = require('cors');
const { verifyToken } = require('./src/middleware/authMiddleware');
const session = require('express-session');
const MongoStore = require('connect-mongo');

// ==================== APP SETUP ====================
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization']
    },
    transports: ['websocket'],
    allowEIO3: true
});

// ==================== MIDDLEWARE ====================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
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
        mongoUrl: 'mongodb+srv://ammarelghamry16:JlEZE86PlrSYbLII@grilli-database.woj3lpf.mongodb.net/Grilli\'ss?retryWrites=true&w=majority&appName=Grilli-Database',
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
mongoose.connect('mongodb+srv://ammarelghamry16:JlEZE86PlrSYbLII@grilli-database.woj3lpf.mongodb.net/Grilli\'ss?retryWrites=true&w=majority&appName=Grilli-Database', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
})
.then(() => {
    console.log('Connected to MongoDB Atlas - Grilli\'ss Database');
})
.catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
});

// Handle MongoDB connection events
mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected');
});

// ==================== UTILITY FUNCTIONS ====================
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

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    
    // Handle specific error types
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: Object.values(err.errors).map(e => e.message)
        });
    }
    
    if (err.name === 'MongoError' || err.name === 'MongoServerError') {
        return res.status(500).json({
            success: false,
            message: 'Database error occurred'
        });
    }
    
    // Default error response
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'An error occurred'
    });
});

// ==================== SOCKET.IO SETUP ====================
// let nextSlideIndex = 0;

// io.on('connection', (socket) => {
//     console.log('User Connected with ID: ' + socket.id);

//     socket.on('getAllSlides', async () => {
//         try {
//             const result = await databaseOps.getAllSlides();
//             nextSlideIndex = result.length;
//             socket.emit('server:slidesFetched', result);
//         } catch (error) {
//             console.error('Error fetching slides:', error);
//             socket.emit('error', { message: 'Error fetching slides' });
//         }
//     });

//     socket.on('addSlider', async (data) => {
//         try {
//             const result = await databaseOps.addSlide(data);
//             socket.emit('server:slideAdded', result);
//         } catch (error) {
//             console.error('Error adding slide:', error);
//             socket.emit('error', { message: error.message });
//         }
//     });

//     socket.on('updateSlider', async (data) => {
//         try {
//             const result = await databaseOps.updateSlide(data.id, data);
//             socket.emit('server:slideUpdated', result);
//         } catch (error) {
//             console.error('Error updating slide:', error);
//             socket.emit('error', { message: error.message });
//         }
//     });

//     socket.on('deleteSlider', async (id) => {
//         try {
//             const result = await databaseOps.deleteSlide(id);
//             socket.emit('server:slideDeleted', { id });
//         } catch (error) {
//             console.error('Error deleting slide:', error);
//             socket.emit('error', { message: error.message });
//         }
//     });

//     socket.on('disconnect', () => {
//         console.log('User disconnected:', socket.id);
//     });
// });

// ==================== SERVER STARTUP ====================
findAvailablePort(3000)
    .then(port => {
        server.listen(port, () => {
            console.log(`Server + SocketIO running on port ${port}`);
        });
    })
    .catch(err => {
        console.error('Failed to start server:', err);
    });

module.exports = app;