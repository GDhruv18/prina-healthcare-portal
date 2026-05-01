# 💊 Prina Healthcare — B2B Pharmaceutical Ordering Platform

A full-stack, production-ready B2B pharmaceutical ordering system built for **Prina Healthcare**, a medical distribution agency. Allows hospitals, doctors, and medical stores to order medicines in bulk online, with a complete admin panel for order fulfillment and management.

---

## 🗂 Project Structure

```
prina-healthcare/
├── backend/                    # Node.js + Express API
│   ├── config/
│   │   └── database.js         # MongoDB connection
│   ├── middleware/
│   │   └── auth.js             # JWT auth + role guards
│   ├── models/
│   │   ├── User.js             # Admin & Customer schema
│   │   ├── Product.js          # Medicine/product schema
│   │   └── Order.js            # Order schema with items
│   ├── routes/
│   │   ├── auth.js             # Login, register, profile
│   │   ├── products.js         # CRUD for medicines
│   │   ├── orders.js           # Place & manage orders
│   │   ├── customers.js        # Customer management (admin)
│   │   ├── admin.js            # Dashboard & analytics
│   │   └── invoices.js         # PDF invoice generation
│   ├── utils/
│   │   └── seeder.js           # Seed database with sample data
│   ├── .env.example
│   ├── package.json
│   └── server.js               # Express app entry point
│
├── frontend/                   # React.js SPA
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   └── AdminLayout.jsx     # Admin sidebar layout
│   │   │   └── customer/
│   │   │       └── CustomerLayout.jsx  # Customer sidebar layout
│   │   ├── context/
│   │   │   ├── AuthContext.jsx         # JWT auth state
│   │   │   └── CartContext.jsx         # Shopping cart state
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   └── RegisterPage.jsx    # 3-step registration
│   │   │   ├── customer/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── CatalogPage.jsx     # Medicine catalog + filters
│   │   │   │   ├── CartPage.jsx        # Cart + order placement
│   │   │   │   ├── OrdersPage.jsx
│   │   │   │   ├── OrderDetailPage.jsx # Order tracking
│   │   │   │   └── ProfilePage.jsx
│   │   │   └── admin/
│   │   │       ├── Dashboard.jsx       # Stats + urgent alerts
│   │   │       ├── Products.jsx        # CRUD medicine catalog
│   │   │       ├── Orders.jsx          # All orders management
│   │   │       ├── OrderDetail.jsx     # Approve/ship/deliver
│   │   │       ├── Customers.jsx       # Approve registrations
│   │   │       └── Analytics.jsx       # Charts & insights
│   │   ├── styles/
│   │   │   └── index.css
│   │   ├── utils/
│   │   │   └── api.js                  # Axios instance + interceptors
│   │   ├── App.jsx                     # Routes + guards
│   │   └── index.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── package.json                # Root — runs both servers
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm v9+

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd prina-healthcare
npm run install:all
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/prina_healthcare
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

### 3. Seed the database

```bash
npm run seed
```

This creates:
- **Admin account**: `admin@prinahealthcare.com` / `Admin@123`
- **3 approved customers** (hospital, clinic, medical store)
- **1 pending customer** (not yet approved)
- **15 medicines** across categories
- **8 sample orders** in various states

### 4. Run the application

```bash
# From root directory — runs both servers
npm run dev

# Or run separately:
npm run dev:backend   # Backend on :5000
npm run dev:frontend  # Frontend on :3000
```

Visit **http://localhost:3000**

---

## 🔐 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@prinahealthcare.com | Admin@123 |
| Hospital | rajesh@cityhospital.com | Customer@123 |
| Clinic | priya@medicareclinic.com | Customer@123 |
| Medical Store | suresh@patelmeds.com | Customer@123 |

---

## 🛠 API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Customer registration | Public |
| POST | `/api/auth/login` | Login (all users) | Public |
| GET | `/api/auth/me` | Get current user | JWT |
| PUT | `/api/auth/profile` | Update profile | JWT |
| POST | `/api/auth/change-password` | Change password | JWT |

### Products
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/products` | List/search medicines | Customer (approved) |
| GET | `/api/products/:id` | Single product | Customer (approved) |
| GET | `/api/products/low-stock` | Low stock alerts | Admin |
| POST | `/api/products` | Create medicine | Admin |
| PUT | `/api/products/:id` | Update medicine | Admin |
| PATCH | `/api/products/:id/stock` | Update stock | Admin |
| DELETE | `/api/products/:id` | Deactivate | Admin |

### Orders
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/orders` | Place order | Customer (approved) |
| GET | `/api/orders` | List orders | JWT (own/all) |
| GET | `/api/orders/:id` | Order detail | JWT |
| PATCH | `/api/orders/:id/status` | Update status | Admin |
| DELETE | `/api/orders/:id` | Cancel order | JWT |

### Admin
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/dashboard` | Dashboard stats | Admin |
| GET | `/api/admin/analytics` | Charts data | Admin |
| GET | `/api/customers` | List customers | Admin |
| GET | `/api/customers/:id` | Customer detail | Admin |
| PATCH | `/api/customers/:id/status` | Approve/reject | Admin |

### Invoices
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/invoices/:orderId` | Download PDF invoice | JWT |

---

## 🗄 Database Schema

### User (Customers + Admin)
```
name, email, password (bcrypt), role (admin|customer)
businessName, businessType (hospital|doctor|medical_store|clinic|other)
phone, address{street,city,state,pincode}, gstin, licenseNumber
status (pending|approved|rejected|suspended)
totalOrders, totalSpent, lastOrderDate
approvedAt, approvedBy, rejectionReason
isActive, notes, createdAt, updatedAt
```

### Product (Medicines)
```
name, slug, composition, manufacturer, category, form, strength, packSize
mrp, price, gstRate (0|5|12|18), hsnCode
stock, lowStockThreshold, unit, minOrderQty, maxOrderQty
batchNumber, expiryDate, manufactureDate
prescriptionRequired, isActive, isFeatured
description, storageInstructions, tags
totalOrdered, viewCount, createdAt, updatedAt
```

### Order
```
orderNumber (auto: PH240001), customer (ref)
items[]: { product, productSnapshot, quantity, unitPrice, gstRate, totalPrice }
subtotal, gstTotal, discount, shippingCharge, totalAmount
status (pending|approved|processing|shipped|delivered|cancelled|rejected)
statusHistory[]: { status, timestamp, updatedBy, note }
deliveryAddress, paymentStatus, paymentMethod, paymentDueDate
trackingNumber, courierPartner, estimatedDelivery, deliveredAt
customerNotes, adminNotes, isUrgent
invoiceGenerated, createdAt, updatedAt
```

---

## ✨ Features

### Customer Portal
- ✅ 3-step business registration with approval workflow
- ✅ Medicine catalog with search, category filter, in-stock filter, sorting
- ✅ Product cards with composition, manufacturer, GST-inclusive pricing
- ✅ Cart with quantity controls, min order enforcement, GST breakdown
- ✅ Order placement with notes, urgency flag, payment method
- ✅ Order history with status tracking (Pending → Approved → Shipped → Delivered)
- ✅ Invoice PDF download (for approved orders)
- ✅ Profile management with address and credentials

### Admin Panel
- ✅ Dashboard with live stats: orders, revenue, pending approvals, low stock
- ✅ Urgent orders alert system
- ✅ Full product CRUD with low-stock alerts (highlighted in warnings)
- ✅ Order management: approve, reject, process, ship (with tracking), deliver
- ✅ Customer approval/rejection/suspension with reasons
- ✅ Analytics: orders per day, revenue trend, top products, revenue by business type
- ✅ PDF invoice generation with GST breakdown

### Technical
- ✅ JWT authentication with role-based guards
- ✅ Rate limiting on all API + strict limit on auth endpoints
- ✅ Helmet security headers
- ✅ Stock reservation on order, restoration on cancel/reject
- ✅ Full-text search on products (MongoDB text index)
- ✅ Paginated APIs throughout
- ✅ Cart persisted in localStorage
- ✅ Responsive Tailwind UI (mobile + desktop)
- ✅ Global error handling & toast notifications

---

## 🚀 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy /build to Vercel, set REACT_APP_API_URL=https://your-backend.render.com/api
```

### Backend → Render
1. Create Web Service pointing to `backend/`
2. Start command: `node server.js`
3. Set environment variables from `.env.example`
4. Use MongoDB Atlas for the database URI

### Environment Variables (Production)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/prina_healthcare
JWT_SECRET=<strong-random-secret-min-32-chars>
FRONTEND_URL=https://your-app.vercel.app
```

---

## 🔒 Security Features
- Passwords hashed with bcrypt (12 rounds)
- JWT expiry (7 days, configurable)
- Rate limiting: 100 req/15min global, 20 req/15min on auth
- Helmet.js security headers
- CORS restricted to frontend URL
- Customer approval gate before any ordering
- Soft deletes (no data loss)

---

*Built with ❤️ for Prina Healthcare — Professional B2B Pharma Distribution*
