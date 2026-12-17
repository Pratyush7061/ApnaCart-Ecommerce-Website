# ApnaCart — E-Commerce Store

A modular full-stack e-commerce application built with **React (Vite + TypeScript)** and a backend API for product catalog and order management.

**Live Demo:** https://apnacart-seven.vercel.app  
**Repository:** https://github.com/Pratyush7061/ApnaCart-Ecommerce-Website

---

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Order Placement Flow (Sequence Diagram)](#order-placement-flow-sequence-diagram)
3. [Frontend Overview](#frontend-overview)
4. [Backend API Endpoints](#backend-api-endpoints)
5. [Database Schema](#database-schema)
6. [Local Setup & Running the Project](#local-setup--running-the-project)
7. [Deployment (Vercel)](#deployment-vercel)

---

## Architecture Overview

```mermaid
flowchart LR
    U[User / Browser] --> FE[React + Vite Frontend]
    FE -->|localStorage| LS[(Cart & Order History)]
    FE -->|REST API| BE[Backend API Server]
    BE --> DB[(MongoDB Atlas)]
```

---

## Order Placement Flow (Sequence Diagram)

```mermaid
sequenceDiagram
    actor User
    participant FE as React Frontend
    participant LS as localStorage
    participant BE as Backend API
    participant DB as MongoDB Atlas

    User->>FE: Open Shop page (/)
    FE->>BE: GET /products
    BE->>DB: Fetch products
    DB-->>BE: Product documents
    BE-->>FE: JSON list of products
    FE-->>User: Render product grid & categories

    User->>FE: Add items to cart
    FE->>LS: Save updated cart

    User->>FE: Open /checkout & submit form
    FE->>FE: Validate customer details
    FE->>BE: POST /orders *(if connected)*
    BE->>DB: Insert order & order items
    DB-->>BE: Order saved (orderId)
    BE-->>FE: Confirmation response
    FE->>LS: Save order summary & clear cart
    FE-->>User: Redirect to /order/:id confirmation page
```

---

## Frontend Overview

The frontend is built with **React**, **Vite**, **TypeScript**, and **React Router**, refactored into a clean modular structure inside `src/`:

### Key Features
* **Product browsing & category filtering:** Fetches products from the backend via `getProducts()` and filters dynamically by category.
* **Product details page:** Shows full product description, pricing in INR (`₹`), quantity selector, and add-to-cart action.
* **Persistent shopping cart:** Cart items and order history are stored in `localStorage` so they survive page refreshes.
* **Cart sidebar preview:** Floating/side cart rail showing subtotal, free-shipping progress (free delivery at ₹4,999+), and quick quantity controls.
* **Checkout & validation:** Client-side validation for name, email, phone, address, city, state, and postal code (no real payment collected—demo flow).
* **Order confirmation:** Displays order reference ID, purchased items, totals, and delivery address.

### Folder Structure
```text
src/
├── api.ts                 # API helper (calls backend via VITE_API_URL)
├── types.ts               # Shared TypeScript interfaces (Product, CartItem, Order, Customer)
├── styles.css             # Global styles and layout
├── main.tsx               # App entry point (BrowserRouter setup)
├── App.tsx                # Global state (cart, orders, products), routing, and layout
├── utils/
│   └── format.ts          # INR currency formatter, shipping constants, localStorage helpers
├── components/
│   ├── Header.tsx         # Navigation bar and live cart count badge
│   ├── Footer.tsx         # Store footer
│   ├── CartSidebar.tsx    # Live cart rail preview with free-shipping progress
│   ├── ProductCard.tsx    # Reusable product tile with quick-add button
│   ├── QuantityControl.tsx# Increment/decrement quantity selector
│   └── Field.tsx          # Reusable form input with validation error display
└── pages/
    ├── Shop.tsx           # Hero section, category filter chips, product grid, story band
    ├── ProductPage.tsx    # Individual product view (/product/:id)
    ├── CartPage.tsx       # Full shopping cart table & order summary (/cart)
    ├── CheckoutPage.tsx   # Customer details form & order submission (/checkout)
    ├── OrderPage.tsx      # Order confirmation receipt (/order/:id)
    └── NotFound.tsx       # 404 fallback page
```

---

## Backend API Endpoints

*(Update route paths/methods below if your backend uses different URLs.)*

| Method | Endpoint | One-line Description | Returns |
| --- | --- | --- | --- |
| `GET` | `/api/products` | Fetches the complete product catalog for the store. | `{ products: Product[] }` |
| `GET` | `/api/products/:id` | Fetches details for a single product by its ID. | `{ product: Product }` |
| `POST` | `/api/orders` | Validates and records a new customer order. | `{ orderId, status, order }` |
| `GET` | `/api/orders/:id` | Retrieves a placed order's details by order ID. | `{ order: Order }` |

---

## Database Schema

This project uses **MongoDB Atlas** for persistent cloud database storage.

*(Update collection/field names below to match your exact backend schema.)*

| Collection Name | Purpose (One-liner) | Key Fields |
| --- | --- | --- |
| `products` | Stores all catalog items shown on the storefront. | `id`, `name`, `category`, `price`, `description`, `image`, `tag` |
| `orders` | Stores placed order headers, customer info, and totals. | `id`, `customer_name`, `email`, `phone`, `address`, `subtotal`, `shipping`, `total`, `created_at` |
| `order_items` | Links each order to the specific products and quantities bought. | `id`, `order_id`, `product_id`, `quantity`, `unit_price` |

---

## Local Setup & Running the Project

### 1. Clone the repository
```bash
git clone [https://github.com/Pratyush7061/ApnaCart-Ecommerce-Website.git](https://github.com/Pratyush7061/ApnaCart-Ecommerce-Website.git)
cd ApnaCart-Ecommerce-Website
```

### 2. Frontend Setup
```bash
npm install
```

Create a `.env` file in the root folder and set your backend API URL:
```env
VITE_API_URL=http://localhost:5000
```

Start the frontend dev server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

### 3. Backend & Database Setup
*(Update these commands based on your backend stack/folder)*
```bash
# Navigate to backend folder (if in a subfolder or separate repo)
cd backend
npm install

# Configure environment variables (e.g., PORT, MONGODB_URI) in .env
# Start the backend server
npm run dev
```

---

## Deployment (Vercel)
* Connected to the `main` branch on GitHub.
* Every push to `main` triggers an automatic build (`npm run build`) and redeployment.
* Make sure `VITE_API_URL` is added in **Vercel Project Settings → Environment Variables**.
