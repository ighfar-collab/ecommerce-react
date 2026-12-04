## 🛒 ShopPro – Fullstack E-Commerce Platform

ShopPro is a modern fullstack e-commerce application built to provide a seamless online shopping experience. The platform allows customers to browse products, manage shopping carts, save favorite products, place orders, and track transactions.

ShopPro also provides an admin dashboard to manage products, customers, orders, and sales reports.

## 🚀 Tech Stack

### Frontend
- React.js
- Vite
- React Router DOM
- Bootstrap 5
- Bootstrap Icons
- Axios
- Context API

### Backend
- Laravel
- PHP
- Laravel Sanctum
- RESTful API
- MySQL
- Middleware Authentication & Authorization

## ✨ Features

### Customer Features
- User Registration & Login
- Secure Authentication using Laravel Sanctum
- Browse Products
- Product Search & Category Filtering
- Product Detail
- Shopping Cart
- Wishlist Management
- Checkout System
- Order History
- Order Detail
- Transaction History
- User Profile Management

### Admin Features
- Admin Dashboard
- Product Management (CRUD)
- Customer Management
- Order Management
- Order Status Management
- Sales Report
- Monthly Revenue Statistics
- Date Range Filtering
- Export Sales Reports to Excel and PDF

## 📁 Project Structure

```text
ShopPro/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Wishlist.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── OrderDetail.jsx
│   │   │   ├── TransactionHistory.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── admin/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
└── backend/
    ├── app/
    │   ├── Http/
    │   │   ├── Controllers/
    │   │   └── Middleware/
    │   └── Models/
    ├── database/
    │   ├── migrations/
    │   └── seeders/
    ├── routes/
    │   └── api.php
    └── .env
```

*Note: Adjust the folder structure according to your actual repository.*

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Backend Setup

```bash
cd shoppro-api

composer install

cp .env.example .env

php artisan key:generate
```

Configure your database in `.env`:

```env
APP_NAME=ShopPro
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=shoppro
DB_USERNAME=root
DB_PASSWORD=
```

Run migrations:

```bash
php artisan migrate
```

Start Laravel server:

```bash
php artisan serve
```

Backend API:

```text
http://127.0.0.1:8000/api
```

### 3. Frontend Setup

```bash
cd frontend

npm install
```

Configure API base URL in your Axios configuration:

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

export default api;
```

Start development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## 🔐 Authentication & Authorization

ShopPro uses Laravel Sanctum for API authentication.

Supported roles:

- Customer
- Admin

Protected API routes use authentication and admin middleware to ensure secure access.

## 🗄️ Database

Main database entities include:

- Users
- Products
- Categories
- Carts
- Wishlists
- Orders
- Transactions

## 📊 Admin Dashboard

The admin dashboard provides an overview of:

- Total Products
- Total Orders
- Total Customers
- Paid Revenue
- Pending Orders
- Monthly Revenue Statistics

## 🌐 Live Demo

**Frontend:** [ShopPro Website](https://shoppro.ighfarhost.com)

**Backend API:** [ShopPro API](https://api-shoppro.sibisadigital.com/api/products)

## 👨‍💻 Developer

**Ighfar Ilaina**

Fullstack Developer | Laravel | React.js | PHP | MySQL
- GitHub: https://github.com/ighfar-collab
- GitLab: https://gitlab.com/users/ighfar/projects

## 🔑 Demo Admin Account

Use the following credentials to access the ShopPro Admin Dashboard:

**Admin**
- **Email:** `admin@shoppro.com`
- **Password:** `Admin12345`

**Note:** This account is provided for demonstration purposes only. Do not use these credentials in a production environment. Change the password before deploying to a public environment.

## 📌 Project Purpose

ShopPro was developed as a fullstack portfolio project to demonstrate practical skills in:

- Frontend development with React
- Backend development with Laravel
- REST API integration
- Database design and management
- Authentication and authorization
- E-commerce business logic
- Admin dashboard development
- Sales reporting and data export

## 📄 License

This project is intended for portfolio and educational purposes.