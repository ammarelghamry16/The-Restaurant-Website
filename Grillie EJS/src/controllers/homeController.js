const HeroSlider = require('../models/HeroSlide');

const homeController = {
    async getHome(req, res) {
        try {
            const slides = await HeroSlider.find().sort({ createdAt: -1 });

            // For initial page load, render with slides
            console.log(`the Slides sent from database`);
            res.render('pages/main/home', {
                heroSlides: slides,
                layout: 'layouts/layout'
            });
        } catch (error) {
            console.error('Error in getHome:', error);
            // If there's an error, render with empty slides
            res.render('pages/main/home', {
                heroSlides: [],
                layout: 'layouts/layout'
            });
        }
    },

    getMenuDemo(req, res) {
        res.render('pages/main/menu')
    },

    getAboutUs(req, res) {
        res.render('pages/main/about')
    },

    getOurChefs(req, res) {
        res.render('pages/main/chefs')
    },

    getContact(req, res) {
        res.render('pages/main/contact')
    },

    /*============================= Real Database ============================= */
    async getAllSlides(req, res) {
        try {
            const slides = await HeroSlider.find().sort({ createdAt: -1 });

            if (!slides || slides.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'No Hero slides found!'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Slides loaded successfully',
                slides
            });
        } catch (error) {
            console.error('Error in getAllSlides:', error);
            return res.status(500).json({
                success: false,
                message: 'Error fetching slides from database'
            });
        }
    }
}

module.exports = homeController;