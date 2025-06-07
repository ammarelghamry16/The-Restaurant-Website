const mongoose = require('mongoose');
const HeroSlider = require('../models/HeroSlide');
const MenuItem = require('../models/MenuItem');

class DatabaseOps {
    constructor() {
        this.heroSlider = {
            addSlide: async (slideData) => {
                try {
                    const slide = new HeroSlider(slideData);
                    await slide.save();
                    return slide;
                } catch (error) {
                    console.error('Error adding slide:', error);
                    throw error;
                }
            },

            updateSlide: async (id, updateData) => {
                try {
                    const slide = await HeroSlider.findByIdAndUpdate(
                        id,
                        updateData,
                        { new: true }
                    );
                    return slide;
                } catch (error) {
                    console.error('Error updating slide:', error);
                    throw error;
                }
            },

            deleteSlide: async (id) => {
                try {
                    await HeroSlider.findByIdAndDelete(id);
                    return true;
                } catch (error) {
                    console.error('Error deleting slide:', error);
                    throw error;
                }
            },

            getAllSlides: async () => {
                try {
                    const slides = await HeroSlider.find().sort({ order: 1 });
                    return slides;
                } catch (error) {
                    console.error('Error getting slides:', error);
                    throw error;
                }
            }
        };

        this.menu = {
            getAllMenuItems: async () => {
                try {
                    const items = await MenuItem.find();
                    return items;
                } catch (error) {
                    console.error('Error getting menu items:', error);
                    throw error;
                }
            },

            getMenuItemById: async (id) => {
                try {
                    const item = await MenuItem.findById(id);
                    return item;
                } catch (error) {
                    console.error('Error getting menu item:', error);
                    throw error;
                }
            },

            addMenuItem: async (itemData) => {
                try {
                    const item = new MenuItem(itemData);
                    await item.save();
                    return item;
                } catch (error) {
                    console.error('Error adding menu item:', error);
                    throw error;
                }
            },

            updateMenuItem: async (id, updateData) => {
                try {
                    const item = await MenuItem.findByIdAndUpdate(
                        id,
                        updateData,
                        { new: true }
                    );
                    return item;
                } catch (error) {
                    console.error('Error updating menu item:', error);
                    throw error;
                }
            },

            deleteMenuItem: async (id) => {
                try {
                    await MenuItem.findByIdAndDelete(id);
                    return true;
                } catch (error) {
                    console.error('Error deleting menu item:', error);
                    throw error;
                }
            }
        };
    }
}

const databaseOps = new DatabaseOps();
module.exports = databaseOps;