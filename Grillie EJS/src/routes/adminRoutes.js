const express = require('express');
const router = express.Router();
const { adminController, setAdminPath } = require('../controllers/adminController');
const upload = require('../middleware/upload');
const multer = require('multer');
const path = require('path');
const { requireRole } = require('../middleware/auth');

// Configure multer for image upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/images/hero-slides');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'slider-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploadMulter = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        // Accept images only
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
            return cb(new Error('Only image files are allowed!'), false);
        }
        cb(null, true);
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// Apply role-based middleware to all admin routes
router.use(requireRole('admin'));

// Apply the setAdminPath middleware to all admin routes
router.use(setAdminPath);

// Admin Dashboard Routes
router.get(['/', '/dashboard'], adminController.getDashboard);
router.get('/home', adminController.getHomeDemo);
router.get('/menu', adminController.getMenu);
router.get('/reservations', adminController.getReservations);
router.get('/customers', adminController.getCustomers);
router.get('/staff', adminController.getStaff);
router.get('/reports', adminController.getReports);
router.get('/settings', adminController.getSettings);
router.get('/logout', adminController.logout);

// Hero Slider Routes
router.post('/home/slider', upload.single('imagePath'), adminController.addSlide);
router.put('/home/slider/:id', upload.single('imagePath'), adminController.updateSlide);
router.delete('/home/slider/:id', adminController.deleteSlide);

// Image upload route
router.post('/upload-image', uploadMulter.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Return the relative path to the uploaded image
        const imagePath = '/images/hero-slides/' + req.file.filename;
        res.json({ imagePath });
    } catch (error) {
        console.error('Error uploading image:', error);
        res.status(500).json({ error: 'Failed to upload image' });
    }
});

module.exports = router; 