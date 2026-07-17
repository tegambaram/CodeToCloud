# Nookmarket — frontend

Hyperlocal e-commerce marketplace frontend. React 19 + Vite + Tailwind v4 +
Framer Motion + React Router.

## Quick start

```bash
npm install
npm run dev
```

Runs on `http://localhost:5173`. Works immediately with **mock data** — no
backend required to demo the full UI.

## What's built

- **Landing** (`/`) — hero + login/signup tab toggle (customer / vendor)
- **Storefront** (`/shop`) — search, category filter, animated product grid,
  stock-pulse badges on low stock
- **Cart** — slide-in drawer (not a page), quantity controls, persists in
  memory across the session
- **Checkout** (`/checkout`) — order summary, simulated order placement,
  animated success state, handles out-of-stock rejection from the backend
- **Vendor dashboard** (`/vendor`, login-gated) — tabbed Catalog manager
  (full CRUD table + modal form) and Insights feed (revenue/orders stats)

## Connecting your FastAPI backend

Everything funnels through **`src/lib/api.js`** — no other file makes a
network call. To go live:

1. Add a `.env` file (copy `.env.example`):
   ```
   VITE_API_URL=http://localhost:8000
   ```
2. Open `src/lib/api.js` and flip:
   ```js
   const USE_MOCK = false
   ```
3. Done. Every page already calls these functions and expects these exact
   shapes — implement your FastAPI routes to match and nothing in the UI
   needs to change.

### Contract your backend needs to match

| Method | Route | Auth | Returns |
|---|---|---|---|
| GET | `/products?category=&search=` | no | `Product[]` |
| GET | `/products/:id` | no | `Product` |
| POST | `/products` | yes | `Product` |
| PUT | `/products/:id` | yes | `Product` |
| DELETE | `/products/:id` | yes | `{ success: true }` |
| POST | `/orders` | yes | `Order` or throws with `{ product_id, available }` on stock conflict |
| GET | `/vendor/orders` | yes | `Order[]` |
| GET | `/vendor/stats` | yes | `VendorStats` |

```ts
Product     { id, vendor_id, name, description, price, stock, category, image_url, created_at }
Order       { id, customer_id, items: [{product_id, quantity, price_at_order}], total, status, created_at }
VendorStats { total_revenue, pending_orders, completed_orders, total_products }
```

**Auth**: this app expects Supabase-issued JWTs. Swap the stub functions in
`src/context/AuthContext.jsx` (`login`) for real
`supabase.auth.signInWithPassword(...)` / `signUp(...)` calls, and store
`session.access_token` as `token`. Every write call already sends
`Authorization: Bearer <token>` — your FastAPI just needs to verify it.

**CORS**: tell your backend teammate to allow your dev origin
(`http://localhost:5173`) and your deployed frontend URL in FastAPI's CORS
middleware.

**Stock concurrency**: `createOrder` in `api.js` is written assuming the
backend re-validates stock at request time and returns a rejection if
something's out of stock — the Checkout page already handles that error
state with a friendly message. Make sure FastAPI does the same
check-then-decrement in a transaction, not trusting the cart's cached
numbers.

## Design system

- Colors, fonts, and radii are CSS custom properties in `src/index.css`
  (`@theme` block) — change the palette in one place, it propagates
  everywhere via Tailwind's `bg-market-green`, `text-marigold`, etc.
- Fonts: **Fraunces** (display/headings) + **Inter** (body) — loaded via
  Google Fonts in `index.css`.
- Icons: `lucide-react`.
- Animation: `framer-motion` — stagger-in grids, spring cart drawer, tap
  micro-interactions, animated success states.

## Folder structure

```
src/
  lib/api.js            <- the ONLY file that talks to the network
  lib/mockData.js        mock products/orders matching the real API shape
  context/AuthContext.jsx
  context/CartContext.jsx
  components/            Navbar, ProductCard, CartDrawer
  pages/                 Landing, Storefront, Checkout, VendorDashboard
```
