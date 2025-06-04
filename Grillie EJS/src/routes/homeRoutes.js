const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Authentication routes
router.post('/auth/signup', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/refresh', authController.refreshAccessToken);
router.post('/auth/logout', authController.logout);

// Protected routes
router.put('/auth/profile', authMiddleware.verifyAccessToken, authController.updateProfile);

// Public routes
router.get('/', homeController.getHome);
router.get('/menu', homeController.getMenuDemo);
router.get('/About', homeController.getAboutUs);
router.get('/chefs', homeController.getOurChefs);
router.get('/contact', homeController.getContact);

module.exports = router; 