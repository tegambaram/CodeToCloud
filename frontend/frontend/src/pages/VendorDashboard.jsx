import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, TrendingUp, Plus, Pencil, Trash2, X, IndianRupee, Clock, CheckCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { getProducts, createProduct, updateProduct, deleteProduct, getVendorStats, categories } from '@/lib/api'

export default function VendorDashboard() {
  const [tab, setTab] = useState('catalog')

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8">
      <h1 className="font-display text-2xl font-semibold text-ink">Vendor hub</h1>
      <p className="mb-6 text-sm text-ink-soft">Manage your listings and track how your store is doing.</p>

      <div className="mb-6 inline-flex rounded-full bg-sage p-1">
        {[
          { id: 'catalog', label: 'Catalog manager', icon: Package },
          { id: 'insights', label: 'Insights feed', icon: TrendingUp },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${
              tab === id ? 'bg-market-green text-paper' : 'text-ink-soft'
            }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'catalog' ? (
          <motion.div key="catalog" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <CatalogManager />
          </motion.div>
        ) : (
          <motion.div key="insights" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <InsightsFeed />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CatalogManager() {
  const { token } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // product being edited, or {} for new

  function refresh() {
    getProducts({}).then((data) => {
      setProducts(data)
      setLoading(false)
    })
  }

  useEffect(refresh, [])

  async function handleDelete(id) {
    await deleteProduct(id, token)
    refresh()
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setEditing({})}
          className="flex items-center gap-1.5 rounded-full bg-marigold px-4 py-2 text-sm font-semibold text-ink transition hover:bg-marigold-dark"
        >
          <Plus size={15} /> New listing
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sage-line bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-sage-line text-xs uppercase tracking-wide text-ink-soft">
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {!loading &&
              products.map((p) => (
                <motion.tr
                  key={p.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="border-b border-sage-line last:border-0"
                >
                  <td className="flex items-center gap-3 px-4 py-3">
                    <img src={p.image_url} alt="" className="h-9 w-9 rounded-lg object-cover" />
                    <span className="font-medium text-ink">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{p.category}</td>
                  <td className="px-4 py-3 text-ink-soft">₹{p.price}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.stock === 0
                          ? 'bg-tomato-soft text-tomato'
                          : p.stock <= 5
                            ? 'bg-marigold/20 text-marigold-dark'
                            : 'bg-leaf-soft text-leaf'
                      }`}
                    >
                      {p.stock === 0 ? 'Out of stock' : `${p.stock} units`}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditing(p)}
                        className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-sage"
                        aria-label={`Edit ${p.name}`}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-full transition hover:bg-tomato-soft hover:text-tomato"
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
          </tbody>
        </table>
        {loading && <div className="p-6 text-center text-sm text-ink-soft">Loading listings…</div>}
        {!loading && products.length === 0 && (
          <div className="p-6 text-center text-sm text-ink-soft">No listings yet. Create your first one.</div>
        )}
      </div>

      <AnimatePresence>
        {editing && (
          <ProductFormModal
            product={editing}
            onClose={() => setEditing(null)}
            onSaved={() => {
              setEditing(null)
              refresh()
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function ProductFormModal({ product, onClose, onSaved }) {
  const { token } = useAuth()
  const isNew = !product.id
  const [form, setForm] = useState({
    name: product.name || '',
    description: product.description || '',
    price: product.price || '',
    stock: product.stock ?? '',
    category: product.category || categories[1],
    image_url: product.image_url || '',
  })
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) }
    if (isNew) await createProduct(payload, token)
    else await updateProduct(product.id, payload, token)
    setSaving(false)
    onSaved()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md rounded-2xl bg-white p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-ink">
            {isNew ? 'New listing' : 'Edit listing'}
          </h3>
          <button onClick={onClose} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-sage">
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            required
            placeholder="Product name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-xl border border-sage-line px-3.5 py-2.5 text-sm outline-none focus:border-market-green"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            className="rounded-xl border border-sage-line px-3.5 py-2.5 text-sm outline-none focus:border-market-green"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="number"
              min="0"
              placeholder="Price ₹"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="rounded-xl border border-sage-line px-3.5 py-2.5 text-sm outline-none focus:border-market-green"
            />
            <input
              required
              type="number"
              min="0"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="rounded-xl border border-sage-line px-3.5 py-2.5 text-sm outline-none focus:border-market-green"
            />
          </div>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-sage-line px-3.5 py-2.5 text-sm outline-none focus:border-market-green"
          >
            {categories.filter((c) => c !== 'All').map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            placeholder="Image URL"
            value={form.image_url}
            onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            className="rounded-xl border border-sage-line px-3.5 py-2.5 text-sm outline-none focus:border-market-green"
          />
          <button
            type="submit"
            disabled={saving}
            className="mt-1 rounded-full bg-market-green py-2.5 text-sm font-semibold text-paper transition hover:bg-market-green-light disabled:opacity-60"
          >
            {saving ? 'Saving…' : isNew ? 'Create listing' : 'Save changes'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}

function InsightsFeed() {
  const { token } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    getVendorStats(token).then(setStats)
  }, [token])

  const cards = stats
    ? [
        { label: 'Gross revenue', value: `₹${stats.total_revenue}`, icon: IndianRupee, color: 'leaf' },
        { label: 'Processing', value: stats.pending_orders, icon: Clock, color: 'marigold' },
        { label: 'Completed orders', value: stats.completed_orders, icon: CheckCircle, color: 'market-green' },
        { label: 'Active listings', value: stats.total_products, icon: Package, color: 'ink' },
      ]
    : []

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {!stats
        ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-sage-line bg-sage" />
          ))
        : cards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-2xl border border-sage-line bg-white p-5"
            >
              <card.icon size={18} className="mb-3 text-market-green" />
              <p className="font-display text-2xl font-semibold text-ink">{card.value}</p>
              <p className="text-xs text-ink-soft">{card.label}</p>
            </motion.div>
          ))}
    </div>
  )
}
