# Motobond Industries – Inventory Management System

## Project Overview

The Motobond Industries Inventory Management System is a MERN stack web application designed to manage adhesive tape inventory, individual roll lengths, stock receipts, tape cutting transactions, vendors and inventory levels.

The system provides three main sections:
- Company Landing Page
- Employee Portal
- Admin Portal

## Technology Stack

**Frontend**
- React.js
- Vite
- CSS
- Axios
- React Router DOM
- Lucide React

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB Atlas

**Deployment**
- Frontend: Vercel
- Backend: Render

## Main Features

### 1. Company Landing Page
- Company introduction
- Product and tape categories
- Industries served
- Company capabilities
- Contact and enquiry section
- Responsive navigation and footer

### 2. Employee Portal
- Search products by name or SKU
- View available rolls and total inventory length
- View individual roll lengths
- Add new stock with vendor and purchase details
- Record tape cutting transactions
- Automatically update remaining roll lengths
- View stock movement history

### 3. Admin Portal
- Inventory dashboard
- Product management
- Vendor management
- Low-stock alerts
- Stock movement history
- Inventory quantity and value overview

### 4. Inventory Management
- Individual roll identification
- Individual remaining-length tracking
- Multiple vendors for products
- Automatic stock updates
- Prevention of cutting beyond available length
- Stock receipt and consumption records
- Damaged and unusable stock exclusion

## Project Structure

```text
motobond-inventory/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── index.html
│   └── vercel.json
├── server/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── server.js
│   └── package.json
└── README.md
```

## Live Application

- Website: https://motobond-inventory-management.vercel.app/
- Employee Portal: https://motobond-inventory-management.vercel.app/employee
- Admin Portal: https://motobond-inventory-management.vercel.app/admin
- Backend API: https://motobond-inventory-api.onrender.com/

## Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB connection string
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/yogesh61105/motobond-inventory-management.git
cd motobond-inventory
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local frontend URL shown in the terminal.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/products | Get products |
| POST | /api/products | Add product |
| PUT | /api/products/:id | Update product |
| GET | /api/vendors | Get vendors |
| POST | /api/vendors | Add vendor |
| GET | /api/inventory/movements | Get stock history |
| POST | /api/inventory/:productId/receive | Receive stock |
| POST | /api/inventory/:productId/cut | Cut stock |

## Security and Configuration

- Database credentials are stored in environment variables.
- The `.env` file must not be uploaded to GitHub.
- MongoDB network access is restricted using configured IP ranges.
- Backend dependencies should be kept updated.

## Developer

Motobond Industries Inventory Management System  
Developed as an academic MERN Stack project.