const mongoose = require('mongoose');
const HeroSlider = require('../models/HeroSlide');
const MenuItem = require('../models/MenuItem');
const PastOrder = require('../models/PastOrder');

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

        this.orders = {
            getOrdersByEmail: async (email) => {
                try {
                    console.log('Searching for orders with email:', email);
                    const orders = await PastOrder.find({ email })
                        .populate({
                            path: 'items.menuItem',
                            model: 'MenuItem'
                        })
                        .sort({ orderDate: -1 })
                        .limit(6);

                    console.log('Found orders:', orders.length);
                    if (orders.length > 0) {
                        console.log('First order items:', orders[0].items.map(item => ({
                            menuItemId: item.menuItem?._id,
                            menuItemName: item.menuItem?.name,
                            quantity: item.quantity
                        })));
                    }

                    if (orders.length === 0) {
                        // Check if any orders exist at all
                        const totalOrders = await PastOrder.countDocuments();
                        console.log('Total orders in database:', totalOrders);
                        // Check if any orders exist with similar email
                        const similarOrders = await PastOrder.find({
                            email: { $regex: email, $options: 'i' }
                        });
                        console.log('Orders with similar email:', similarOrders.length);
                    }
                    return orders;
                } catch (error) {
                    console.error('Error getting orders by email:', error);
                    throw error;
                }
            },

            createOrder: async (orderData) => {
                try {
                    const order = new PastOrder(orderData);
                    await order.save();
                    return order;
                } catch (error) {
                    console.error('Error creating order:', error);
                    throw error;
                }
            },

            getOrderById: async (id) => {
                try {
                    const order = await PastOrder.findById(id);
                    return order;
                } catch (error) {
                    console.error('Error getting order:', error);
                    throw error;
                }
            },

            getActiveOrder: async (userId) => {
                try {
                    // Find the most recent order that is not completed or cancelled
                    const activeOrder = await PastOrder.findOne({
                        userId,
                        status: { $nin: ['completed', 'cancelled'] }
                    })
                        .sort({ orderDate: -1 })
                        .populate('items.menuItem');

                    return activeOrder;
                } catch (error) {
                    console.error('Error getting active order:', error);
                    throw error;
                }
            },

            createTrackingOrder: async (orderData) => {
                try {
                    const order = new PastOrder(orderData);
                    await order.save();
                    return order;
                } catch (error) {
                    console.error('Error creating tracking order:', error);
                    throw error;
                }
            }
        };
    }
}

const databaseOps = new DatabaseOps();
module.exports = databaseOps;