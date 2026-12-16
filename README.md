# ApnaCart — E-Commerce Cart & Checkout

A responsive storefront assessment project built with React, TypeScript, and Vite. It includes a product catalogue, product details, shopping cart, quantity controls, dynamic totals, checkout validation, and an order confirmation page.

**Payment processing is intentionally not included**, as requested in the assessment.

## Features

- Product listing with category filters and product details
- Add products to cart, update quantities, and remove items
- Dynamic subtotal and shipping calculation
- ₹99 shipping; free shipping for orders of ₹4,999 or more
- Checkout form with client-side validation
- Order confirmation with order reference and delivery details
- Cart and orders persist in browser `localStorage`
- Responsive desktop and mobile layouts

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (normally `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

The production build is generated in `dist/`.

## Sample test flow

1. Open the shop and select the **Clothes** category.
2. Open **Classic Cotton T-Shirt**, set quantity to 2, and choose **Add to cart**.
3. Return to the shop and add **Nova X5 Smartphone** from its product card.
4. Open **Cart**. Expected totals:
   - Classic Cotton T-Shirt: 2 × ₹799 = ₹1,598
   - Nova X5 Smartphone: 1 × ₹14,999 = ₹14,999
   - Subtotal: ₹16,597
   - Shipping: Free
   - Total: ₹16,597
5. Remove Classic Cotton T-Shirt. Nova X5 Smartphone remains at ₹14,999; shipping is free; total becomes ₹14,999.
6. Change Nova X5 Smartphone quantity to 3. Subtotal becomes ₹44,997; shipping is free; total becomes ₹44,997.
7. Choose **Checkout** and submit the empty form to verify validation messages.
8. Enter sample details:
   - Name: Avery Chen
   - Email: avery@example.com
   - Phone: 4155550136
   - Address: 18 Birch Street
   - City: Oakland
   - State: CA
   - Postal code: 94611
   - Notes: Leave it on the porch.
9. Choose **Place order**. The confirmation page displays the order reference, items, total, and delivery address.
10. Refresh the confirmation page. The order remains available in the same browser.

## Deployment

### Vercel

1. Push this project to a GitHub repository.
2. In Vercel, import the repository.
3. Framework preset: **Vite**.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy. `vercel.json` provides the client-side route rewrite.

### Netlify

1. Connect the GitHub repository.
2. Build command: `npm run build`.
3. Publish directory: `dist`.
4. `public/_redirects` is included for client-side routes.

## Important implementation note

This assessment version is a frontend-only demo. Cart and order data are stored in the visitor's browser using `localStorage`; they are not shared across devices and are not saved to a server/database. For a production multi-user store, add a backend API, database, server-side validation, authentication, and secure order storage. No payment gateway is integrated.
