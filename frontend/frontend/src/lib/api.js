// ============================================================================
// API CONTRACT LAYER
// ----------------------------------------------------------------------------
// Every component in this app calls functions from THIS file only — never
// fetch() directly, never import mock data directly.
//
// HOW TO GO LIVE:
//   1. Set VITE_API_URL in your .env (e.g. VITE_API_URL=http://localhost:8000)
//   2. Flip USE_MOCK to false below
//   3. Done. No component code changes.
//
// BACKEND CONTRACT (share this with your FastAPI teammate):
//   GET    /products?category=&search=        -> Product[]
//   GET    /products/:id                       -> Product
//   POST   /products            (auth)         -> Product
//   PUT    /products/:id        (auth)         -> Product
//   DELETE /products/:id        (auth)         -> { success: true }
//   POST   /orders              (auth)         -> Order | { error, product_id }
//   GET    /vendor/orders       (auth)         -> Order[]
//   GET    /vendor/stats        (auth)         -> VendorStats
//
// Product   { id, vendor_id, name, description, price, stock, category, image_url, created_at }
// Order     { id, customer_id, items: [{product_id, quantity, price_at_order}], total, status, created_at }
// VendorStats { total_revenue, pending_orders, completed_orders, total_products }
// ============================================================================

import { mockProducts, mockOrders, mockCategories, mockVendors } from './mockData'

const USE_MOCK = true

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// simulate realistic network latency in mock mode so loading states are honest
const delay = (ms = 350) => new Promise((res) => setTimeout(res, ms))

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(options.token),
      ...options.headers,
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw { status: res.status, ...body }
  }
  return res.json()
}

// ---- in-memory mock store (mutated so cart/checkout feel real in a demo) ----
let _mockProducts = mockProducts.map((p) => ({ ...p }))
let _mockOrders = [...mockOrders]

export const categories = mockCategories
export const vendors = mockVendors

export async function getProducts({ category, search } = {}) {
  if (USE_MOCK) {
    await delay()
    return _mockProducts.filter((p) => {
      const matchesCategory = !category || category === 'All' || p.category === category
      const matchesSearch = !search || p.name.toLowerCase().includes(search.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }
  const params = new URLSearchParams()
  if (category && category !== 'All') params.set('category', category)
  if (search) params.set('search', search)
  return request(`/products?${params.toString()}`)
}

export async function getProduct(id) {
  if (USE_MOCK) {
    await delay(200)
    return _mockProducts.find((p) => p.id === id)
  }
  return request(`/products/${id}`)
}

export async function createProduct(data, token) {
  if (USE_MOCK) {
    await delay()
    const newProduct = {
      id: `p${Date.now()}`,
      vendor_id: 'v1',
      created_at: new Date().toISOString(),
      ...data,
    }
    _mockProducts = [newProduct, ..._mockProducts]
    return newProduct
  }
  return request('/products', { method: 'POST', body: JSON.stringify(data), token })
}

export async function updateProduct(id, data, token) {
  if (USE_MOCK) {
    await delay()
    _mockProducts = _mockProducts.map((p) => (p.id === id ? { ...p, ...data } : p))
    return _mockProducts.find((p) => p.id === id)
  }
  return request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data), token })
}

export async function deleteProduct(id, token) {
  if (USE_MOCK) {
    await delay()
    _mockProducts = _mockProducts.filter((p) => p.id !== id)
    return { success: true }
  }
  return request(`/products/${id}`, { method: 'DELETE', token })
}

// The important one: backend re-validates stock server-side, never trusts
// whatever number the cart last displayed on screen.
export async function createOrder(items, token) {
  if (USE_MOCK) {
    await delay(600)
    for (const item of items) {
      const product = _mockProducts.find((p) => p.id === item.product_id)
      if (!product || product.stock < item.quantity) {
        const err = new Error('insufficient_stock')
        err.product_id = item.product_id
        err.available = product ? product.stock : 0
        throw err
      }
    }
    _mockProducts = _mockProducts.map((p) => {
      const item = items.find((i) => i.product_id === p.id)
      return item ? { ...p, stock: p.stock - item.quantity } : p
    })
    const order = {
      id: `o${Date.now()}`,
      customer_id: 'c_demo',
      items: items.map((i) => ({
        ...i,
        price_at_order: _mockProducts.find((p) => p.id === i.product_id)?.price ?? 0,
      })),
      total: items.reduce((sum, i) => {
        const p = mockProducts.find((mp) => mp.id === i.product_id)
        return sum + (p?.price ?? 0) * i.quantity
      }, 0),
      status: 'confirmed',
      created_at: new Date().toISOString(),
    }
    _mockOrders = [order, ..._mockOrders]
    return order
  }
  return request('/orders', { method: 'POST', body: JSON.stringify({ items }), token })
}

export async function getVendorOrders(token) {
  if (USE_MOCK) {
    await delay()
    return _mockOrders
  }
  return request('/vendor/orders', { token })
}

export async function getVendorStats(token) {
  if (USE_MOCK) {
    await delay()
    const total_revenue = _mockOrders.reduce((sum, o) => sum + o.total, 0)
    const pending_orders = _mockOrders.filter((o) => o.status === 'pending').length
    const completed_orders = _mockOrders.filter((o) => o.status === 'completed' || o.status === 'confirmed').length
    return {
      total_revenue,
      pending_orders,
      completed_orders,
      total_products: _mockProducts.length,
    }
  }
  return request('/vendor/stats', { token })
}
