# 🍽️ Grilli Restaurant - Full-Stack Web Application

> A modern, feature-rich restaurant website with real-time order tracking, admin dashboard, and seamless user experience.

[![Live Demo](https://img.shields.io/badge/demo-live-success)](YOUR_LIVE_DEMO_URL)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)](https://expressjs.com/)

## 🎯 Project Overview

A comprehensive restaurant management system built from scratch, featuring customer-facing ordering system and a complete admin dashboard for restaurant operations. This project demonstrates full-stack development skills, real-time communication, and modern web application architecture.

**🔗 [View Live Demo](YOUR_LIVE_DEMO_URL)** | **📹 [Watch Video Demo](YOUR_VIDEO_URL)**

## ✨ Key Features

### 🛍️ Customer Experience
- **Dynamic Menu System** - Browse categorized menu items with real-time filtering
- **Smart Shopping Cart** - Add items with size/extras customization
- **Table Reservations** - Book tables with date/time validation
- **Real-Time Order Tracking** - Live updates via Socket.IO
- **Secure Authentication** - JWT-based user registration and login
- **Responsive Design** - Optimized for mobile, tablet, and desktop

### 👨‍💼 Admin Dashboard
- **Order Management** - View, update, and track all orders in real-time
- **Menu Management** - CRUD operations for menu items with image upload
- **Reservation System** - Manage table bookings and availability
- **Customer Management** - View and manage user accounts
- **Hero Slider Control** - Update homepage carousel images
- **FAQ Management** - Maintain frequently asked questions
- **Settings Panel** - Configure restaurant information

### 🔧 Technical Highlights
- **Real-time Communication** - Socket.IO for live order updates
- **Payment Integration** - Stripe payment processing
- **Session Management** - Secure session handling with MongoDB store
- **File Upload** - Multer for image uploads
- **Data Validation** - Mongoose schema validation
- **Security** - bcrypt password hashing, JWT tokens, CORS protection

## 🛠️ Technology Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **Socket.IO** - Real-time bidirectional communication
- **JWT** - Secure authentication
- **bcrypt** - Password encryption

### Frontend
- **EJS** - Server-side templating
- **Vanilla JavaScript** - Client-side interactivity
- **CSS3** - Modern styling with animations
- **Socket.IO Client** - Real-time updates

### DevOps & Tools
- **MongoDB Atlas** - Cloud database hosting
- **Stripe** - Payment processing
- **Git** - Version control
- **npm** - Package management

## 📸 Screenshots

### Homepage with Hero Slider
![Homepage](public/images/hero-slides/hero-slider-1.jpg)

### Interactive Menu
*Browse menu items with categories, search, and filters*

### Admin Dashboard
*Comprehensive admin panel for managing all aspects of the restaurant*

### Real-Time Order Tracking
*Customers receive live updates on their order status*

## 🎓 What I Learned

This project helped me develop and strengthen skills in:

- **Full-Stack Development** - Building complete applications from database to UI
- **Real-Time Communication** - Implementing WebSocket connections with Socket.IO
- **Database Design** - Creating efficient MongoDB schemas and relationships
- **Authentication & Security** - Implementing JWT, session management, and password hashing
- **API Development** - Building RESTful APIs with Express
- **Payment Integration** - Working with Stripe API
- **Responsive Design** - Creating mobile-first, accessible interfaces
- **State Management** - Handling complex application state
- **Error Handling** - Implementing robust error handling and validation

## 🏗️ Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Client    │◄───────►│   Express   │◄───────►│   MongoDB   │
│  (Browser)  │         │   Server    │         │   Database  │
└─────────────┘         └─────────────┘         └─────────────┘
       │                       │
       │                       │
       └───────Socket.IO───────┘
          (Real-time Updates)
```

## 📊 Project Stats

- **Lines of Code**: ~5,000+
- **Development Time**: 3-4 weeks
- **Database Collections**: 11
- **API Endpoints**: 20+
- **Pages**: 15+

## 🔐 Demo Credentials

**Admin Access:**
- Email: `admin@gmail.com`
- Password: `admin123`

**User Access:**
- Email: `demo@gmail.com`
- Password: `demo123`

*Note: Demo data resets every 24 hours*

## 🎯 Future Enhancements

- [ ] Email notifications for orders and reservations
- [ ] Customer reviews and ratings system
- [ ] Loyalty points program
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Integration with delivery services

## 📝 License

This project is open source and available under the [ISC License](LICENSE).

## 👤 About Me

**Ammar Yasser**
- 💼 Full-Stack Developer
- 📧 Email: your.email@example.com
- 🔗 LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)
- 🌐 Portfolio: [Your Portfolio](https://yourportfolio.com)
- 💻 GitHub: [@yourusername](https://github.com/yourusername)

## 🙏 Acknowledgments

This project was built as part of my portfolio to demonstrate full-stack development capabilities.

---

⭐ **If you like this project, please give it a star!** ⭐

*Built with ❤️ by Ammar Yasser*
