# 🍽️ Grilli Restaurant - Full-Stack Web Application

> A modern, feature-rich restaurant website with real-time order tracking, admin dashboard, and seamless user experience.

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://adequate-reverence-production-3c29.up.railway.app)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)](https://expressjs.com/)

## 🎯 Project Overview

A comprehensive restaurant management system built from scratch, featuring customer-facing ordering system and a complete admin dashboard for restaurant operations. This project demonstrates full-stack development skills, real-time communication, and modern web application architecture.

**🔗 [View Live Demo](https://adequate-reverence-production-3c29.up.railway.app)**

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

### Customer Interface

<div align="center">
  <img src="public/images/user ss/Screenshot 2026-05-22 154534.png" alt="Homepage" width="800"/>
  <p><em>Homepage with Hero Slider and Featured Sections</em></p>
</div>

<div align="center">
  <img src="public/images/user ss/Screenshot 2026-05-22 160338.png" alt="Menu Page" width="800"/>
  <p><em>Interactive Menu with Categories and Filters</em></p>
</div>

<div align="center">
  <img src="public/images/user ss/Screenshot 2026-05-22 160422.png" alt="Cart" width="800"/>
  <p><em>Shopping Cart with Item Customization</em></p>
</div>

<div align="center">
  <img src="public/images/user ss/Screenshot 2026-05-22 160547.png" alt="Checkout" width="800"/>
  <p><em>Secure Checkout with Stripe Payment</em></p>
</div>

<div align="center">
  <img src="public/images/user ss/Screenshot 2026-05-22 160624.png" alt="Order Tracking" width="800"/>
  <p><em>Real-Time Order Tracking</em></p>
</div>

### Admin Dashboard

<div align="center">
  <img src="public/images/admin ss/Screenshot 2026-05-22 160048.png" alt="Admin Dashboard" width="800"/>
  <p><em>Admin Dashboard Overview</em></p>
</div>

<div align="center">
  <img src="public/images/admin ss/Screenshot 2026-05-22 160136.png" alt="Order Management" width="800"/>
  <p><em>Order Management System</em></p>
</div>

<div align="center">
  <img src="public/images/admin ss/Screenshot 2026-05-22 160156.png" alt="Menu Management" width="800"/>
  <p><em>Menu Management with CRUD Operations</em></p>
</div>

<div align="center">
  <img src="public/images/admin ss/Screenshot 2026-05-22 160843.png" alt="Reservations" width="800"/>
  <p><em>Reservation Management</em></p>
</div>

<div align="center">
  <img src="public/images/admin ss/Screenshot 2026-05-22 160854.png" alt="Settings" width="800"/>
  <p><em>Restaurant Settings Panel</em></p>
</div>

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

### Admin Access
- **Email:** `admin@gmail.com`
- **Password:** `admin123`
- **Features:** Full dashboard access, order management, menu management, reservations, customer management, settings

### Customer Access
- **Email:** `aa@gmail.com`
- **Password:** `user123`
- **Features:** Browse menu, place orders, track orders in real-time, make reservations, manage profile

### Test Payment (Stripe)
- **Card Number:** `4242 4242 4242 4242`
- **Expiry:** Any future date (e.g., `12/34`)
- **CVC:** Any 3 digits (e.g., `123`)
- **ZIP:** Any 5 digits (e.g., `12345`)

## 👤 About Me

**Ammar Yasser**
- 💼 Full-Stack Developer
- 📧 Email: ammarelghamry16@gmail.com
- 🔗 LinkedIn: [Ammar Yasser](https://www.linkedin.com/in/ammar-yasser-892605304)
- 💻 GitHub: [@ammarelghamry16](https://github.com/ammarelghamry16)

## 🙏 Acknowledgments

This project was built as part of my portfolio to demonstrate full-stack development capabilities.

---

⭐ **If you like this project, please give it a star!** ⭐

*Built with ❤️ by Ammar Yasser*
