<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Deal.Post - AI-Powered Shopping & Escrow App

Deal.Post is a modern, full-stack, AI-powered e-commerce application. It integrates robust features like an AI Shopping Assistant, unified search, real-time location mapping, and a comprehensive Escrow payment gateway for secure transactions.

This platform empowers users to search, browse, chat with AI, and buy/sell products securely using an escrow-backed checkout system.

## 📱 Screens & UI Components Completed

1. **Home / Product Discovery Screen (`/'`)**
   - Interactive hero section with a dynamic search bar and animated AI chat triggers.
   - Unified Top Header with Account access, Wallet Balance, and category navigation.
   - Flash Deals Carousel & Top Deals Grid displaying products.
   - Integrated Radius Slider for location-based deal filtering.

2. **Authentication Page (`AuthPage.tsx`)**
   - Beautiful Glassmorphism UI for secure Sign Up and Log In.
   - Real-time form validation.
   - Automatically handles session JWTs and user data storage.
   - Instant redirecting logic after login/logout, protecting Account and Checkout routes.

3. **Product Detail Page (`ProductDetail.tsx`)**
   - Dedicated full-page view for individual products.
   - Enhanced product images, price calculation based on quantity selector.
   - Dual actions: `Add to Cart` and instant `Secure Buy (Escrow)`.
   - Dynamic trust badges (Fast Delivery, Escrow Protected, Genuine Product) and active seller status verification.

4. **Cart & Secure Checkout Sidebar**
   - Accessible from anywhere in the app.
   - Interactive quantity adjustments.
   - Subtotal / Escrow Fee calculation.
   - One-click `Secure Checkout` that auto-routes through the Escrow Gateway.

5. **My Account & Orders Page (`AccountPage.tsx`)**
   - Profile Header displaying Avatar, User Details, and Live Wallet Balance.
   - Two unified tabs: **My Purchases** and **My Sales**.
   - Integrated Escrow action buttons (`Pay to Escrow`, `Confirm Received & Release Funds`).
   - Order Status Tracking (`Order Placed`, `In Escrow`, `Shipped`, `Completed`).

6. **Location Selector (`LocationModal.tsx`)**
   - Modal popup on startup (dismissible) to optionally lock-in a user's city/pincode.
   - Auto-fetches Geographic Location silently upon Login using OSM Nominatim backward-geocoding to resolve precise City names.

7. **AI Chat Assistant (`AIChat.tsx`)**
   - Floating chat interface to assist with product finding, questions, or generating searches based on human prompts.

## 🛠️ Core Functionality & Corrections Made

1. **PostgreSQL + Sequelize Backend Initialization**
   - Migrated from local mock states to a firm Postgres Backend with `User`, `Deal`, and `Order` DB models.

2. **Escrow Payment Gateway Implementation**
   - Built a secure lifecycle routing system from buyer selection -> cart checkout -> order tracking -> fund holding -> escrow release.
   - Allowed dynamic purchases of both verified Real DB deals and Mock "Fetched" Deals (by dynamically provisioning deals mid-purchase).

3. **Gemini API Integration Refined**
   - Connected Google GenAI to handle dynamic user inquiries and JSON-based smart product searches.
   - **Correction**: Upgraded model ID from restricted `gemini-1.5-flash-latest` directly to `gemini-2.5-flash` to bypass rate limits (Quota Exceeded 429) & unsupported (404) errors on the Free Tier.

4. **Secure JWT Auth Architecture**
   - **Correction**: Added `authMiddleware` to backend routes.
   - Upgraded frontend session management to instantly reroute upon logout or attempt to hit a gated URL without a session token.

5. **TailwindCSS V4 Upgrade**
   - **Correction**: Resolved `Unknown at rule @tailwind` by migrating the build process correctly to `@tailwindcss/postcss` & standardizing CSS imports.

6. **Unified Cart & Buy Flow**
   - **Correction**: Replaced disjointed prompt boxes on product cards with a centralized cart slider that aggregates amounts and creates Escrow transactions systematically.

## 🚀 Run Locally

### 1. Backend Server Setup
Navigate into the `/server` folder:
```bash
cd server
npm install
```

Configure your `.env`:
```text
PORT=4000
GEMINI_API_KEY=AIzaSy... (Your working gemini-2.5-flash key)
```

Start the backend:
```bash
npm run dev
```

### 2. Frontend React Client Setup
In your root application directory:
```bash
npm install
npm run dev
```

Your app will be live at `http://localhost:5173` pointing its secure endpoints to `http://localhost:4000`.
