# Nookmarket — backend

FastAPI + Supabase Postgres. Implements the exact contract the frontend
already expects — flip `USE_MOCK = false` in the frontend's `src/lib/api.js`
once this is running and the whole app is live on a real database.

## 1. Set up Supabase (5 minutes)

1. Create a project at [supabase.com](https://supabase.com) (free tier).
2. Go to **SQL Editor → New query**, paste the entire contents of
   `schema.sql` from this folder, and run it. This creates:
   - `products`, `orders`, `order_items` tables
   - Row Level Security policies (safety net; the backend itself uses the
     service key and bypasses these)
   - `place_order()` — a Postgres function that locks stock rows and
     validates availability **inside the database transaction**, so two
     simultaneous checkouts on the last unit of a product cannot both
     succeed. This is what satisfies the brief's concurrency requirement —
     it is not something you can safely do with a plain Python
     check-then-decrement.
3. Go to **Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` key (**not** the `anon` key) → `SUPABASE_SERVICE_ROLE_KEY`

## 2. Run the backend

```bash
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# paste your SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY into .env

uvicorn app.main:app --reload --port 8000
```

Visit `http://localhost:8000/docs` for interactive Swagger docs — good for
testing endpoints before wiring the frontend.

## 3. Connect the frontend

In your frontend's `.env`:
```
VITE_API_URL=http://localhost:8000
```
In `src/lib/api.js`:
```js
const USE_MOCK = false
```
That's the entire integration. No component code changes — the frontend
was built against this exact contract from the start.

## Auth model

The frontend authenticates directly against Supabase Auth (not this
backend) and gets back a JWT. Every write request to this API sends that
JWT as `Authorization: Bearer <token>`. `app/auth.py` verifies it by asking
Supabase's own auth API to resolve the token to a user — no manual JWT
secret handling needed.

Reads (`GET /products`, `GET /products/{id}`) are public, matching the
brief's storefront requirement that browsing doesn't need login.

## Endpoints

| Method | Route | Auth | Notes |
|---|---|---|---|
| GET | `/products?category=&search=` | no | filters are optional |
| GET | `/products/{id}` | no | |
| POST | `/products` | yes | `vendor_id` set from the token, not the body |
| PUT | `/products/{id}` | yes | 403 if you don't own the listing |
| DELETE | `/products/{id}` | yes | 403 if you don't own the listing |
| POST | `/orders` | yes | calls `place_order()`, returns 409 with `{product_id, available}` on stock conflict |
| GET | `/vendor/orders` | yes | orders containing this vendor's products |
| GET | `/vendor/stats` | yes | revenue, pending/completed counts, listing count |

## Project structure

```
app/
  main.py           FastAPI app, CORS config, router registration
  database.py       Supabase client (service_role key)
  auth.py           JWT -> user dependency, used on every protected route
  schemas.py        Pydantic request/response models
  routers/
    products.py     product CRUD
    orders.py       checkout, calls the place_order RPC
    vendor.py       vendor order history + aggregate stats
schema.sql          run this in Supabase's SQL editor once
```

## Deploying

Any host that runs a Python ASGI app works — Render and Railway both have
free tiers and deploy straight from a GitHub repo. Set the same three env
vars (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_ORIGINS`) in
whichever dashboard you use, and add your deployed frontend's URL to
`ALLOWED_ORIGINS` or CORS will silently block every request.
