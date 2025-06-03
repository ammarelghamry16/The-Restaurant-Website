const path = require('path');
const fs = require('fs').promises;
const HeroSlider = require('../models/HeroSlide');

// Middleware to set path for all admin views
const setAdminPath = (req, res, next) => {
    res.locals.path = '/admin' + req.path;
    next();
};

let slidesArr = [
    {
        imagePath: '/images/hero-slider-1.jpg',
        subtitle: 'Tradational & Hygine',
        title: `For the love of <br>delicious food`,
        description: 'Come with family & feel the joy of mouthwatering food'
    },
    {
        imagePath: '/images/hero-slider-2.jpg',
        subtitle: 'delightful experience',
        title: `Flavors Inspired by <br>
                            the Seasons`,
        description: 'Come with family & feel the joy of mouthwatering food'
    }
]

const adminController = {
    // Admin Dashboard Methods
    getDashboard(req, res) {
        res.render('pages/admin/dashboard', {
            layout: 'layouts/AdminLayout',
        });
    },

    getHomeDemo(req, res) {
        res.render('pages/admin/Home', {
            layout: 'layouts/AdminLayout',
            heroSlides: slidesArr
        });
    },

    getOrders(req, res) {
        res.render('pages/admin/orders', {
            layout: 'layouts/AdminLayout'
        });
    },

    getMenu(req, res) {
        res.render('pages/admin/menu', {
            layout: 'layouts/AdminLayout'
        });
    },

    getReservations(req, res) {
        res.render('pages/admin/reservations', {
            layout: 'layouts/AdminLayout'
        });
    },

    getCustomers(req, res) {
        res.render('pages/admin/customers', {
            layout: 'layouts/AdminLayout'
        });
    },

    getStaff(req, res) {
        res.render('pages/admin/staff', {
            layout: 'layouts/AdminLayout'
        });
    },

    getReports(req, res) {
        res.render('pages/admin/reports', {
            layout: 'layouts/AdminLayout'
        });
    },

    getSettings(req, res) {
        res.render('pages/admin/settings', {
            layout: 'layouts/AdminLayout'
        });
    },

    logout(req, res) {
        // Add your logout logic here (e.g., destroying session)
        res.redirect('/admin/login');
    },

    // Hero Slider Methods
    async getAllSlides(req, res) {
        try {
            const slides = await HeroSlider.find().sort({ createdAt: -1 });
            res.json(slides);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching slides', error: error.message });
        }
    },

    async addSlide(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({ message: 'No image file provided' });
            }

            const newSlide = {
                imagePath: '/images/hero-slides/' + req.file.filename,
                subtitle: req.body.subtitle,
                title: req.body.title,
                description: req.body.description
            };

            /// HERE SUPPOSE THEN  PUT DATABASE LOGIC
            slidesArr.push(newSlide);
            res.status(201).json(newSlide);
        } catch (error) {
            res.status(500).json({ message: 'Error adding slide', error: error.message });
        }
    },

    async updateSlide(req, res) {
        try {
            const slideId = parseInt(req.params.id);
            const updateData = { ...req.body };

            if (req.file) {
                // Delete old image if it exists
                const oldSlide = slidesArr[slideId];
                if (oldSlide && oldSlide.imagePath) {
                    const oldImagePath = path.join('public', oldSlide.imagePath);
                    try {
                        await fs.unlink(oldImagePath);
                    } catch (error) {
                        console.error('Error deleting old image:', error);
                    }
                }

                updateData.imagePath = '/images/hero-slides/' + req.file.filename;
            } else {
                // If no new image is uploaded, keep the existing image path
                updateData.imagePath = slidesArr[slideId].imagePath;
            }

            slidesArr[slideId] = { ...slidesArr[slideId], ...updateData };
            res.json(slidesArr[slideId]);
        } catch (error) {
            res.status(500).json({ message: 'Error updating slide', error: error.message });
        }
    },

    async deleteSlide(req, res) {
        try {
            const slideId = parseInt(req.params.id);
            const slide = slidesArr[slideId];

            if (!slide) {
                return res.status(404).json({ message: 'Slide not found' });
            }

            // Delete image file
            if (slide.imagePath) {
                const imagePath = path.join('public', slide.imagePath);
                try {
                    await fs.unlink(imagePath);
                } catch (error) {
                    console.error('Error deleting image file:', error);
                }
            }

            slidesArr.splice(slideId, 1);
            res.json({ message: 'Slide deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting slide', error: error.message });
        }
    }
};

module.exports = { adminController, setAdminPath }; 