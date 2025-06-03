// ==================== IMPORTS ====================
const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const mongoose = require('mongoose');
const http = require('http');
const { Server } = require('socket.io');
const [dbDemo, databaseOps] = require('./src/services/databaseOps');
const cors = require('cors');
const { verifyToken } = require('./src/middleware/auth');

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

// ==================== VIEW ENGINE SETUP ====================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/layout');
app.use(express.static(path.join(__dirname, 'public')));

// ==================== DATABASE CONNECTION ====================
mongoose.connect('mongodb+srv://ammarelghamry16:JlEZE86PlrSYbLII@grilli-database.woj3lpf.mongodb.net/Grilli\'ss?retryWrites=true&w=majority&appName=Grilli-Database')
    .then(() => {
        console.log('Connected to MongoDB Atlas - Grilli\'ss Database');
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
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
app.use('/admin', verifyToken, adminRoutes);
app.use('/', homeRoutes);

// ==================== ERROR HANDLING ====================
const { handle500, handle404 } = require('./src/middleware/ErrorHandler');
app.use(handle500);
app.use(handle404);

// ==================== SOCKET.IO SETUP ====================
let nextSlideIndex = 0;

io.on('connection', (socket) => {
    console.log('User Connected with ID: ' + socket.id);

    socket.on('getAllSlides', async () => {
        try {
            const result = await databaseOps.getAllSlides();
            nextSlideIndex = result.length;
            socket.emit('server:slidesFetched', result);
        } catch (error) {
            console.error('Error fetching slides:', error);
            socket.emit('error', { message: 'Error fetching slides' });
        }
    });

    socket.on('addSlider', async (data) => {
        try {
            const result = await databaseOps.addSlide(data);
            socket.emit('server:slideAdded', result);
        } catch (error) {
            console.error('Error adding slide:', error);
            socket.emit('error', { message: error.message });
        }
    });

    socket.on('updateSlider', async (data) => {
        try {
            const result = await databaseOps.updateSlide(data.id, data);
            socket.emit('server:slideUpdated', result);
        } catch (error) {
            console.error('Error updating slide:', error);
            socket.emit('error', { message: error.message });
        }
    });

    socket.on('deleteSlider', async (id) => {
        try {
            const result = await databaseOps.deleteSlide(id);
            socket.emit('server:slideDeleted', { id });
        } catch (error) {
            console.error('Error deleting slide:', error);
            socket.emit('error', { message: error.message });
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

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