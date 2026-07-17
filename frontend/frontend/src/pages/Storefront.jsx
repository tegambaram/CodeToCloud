import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search } from 'lucide-react'
import { getProducts, categories } from '@/lib/api'
import ProductCard from '@/components/ProductCard'

const gridVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
}

export default function Storefront() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  useEffect(() => {
    setLoading(true)
    const timeout = setTimeout(() => {
      getProducts({ category, search }).then((data) => {
        setProducts(data)
        setLoading(false)
      })
    }, 200) // debounce search
    return () => clearTimeout(timeout)
  }, [category, search])

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Today's storefront</h1>
          <p className="text-sm text-ink-soft">Fresh stock from vendors near you.</p>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input
            type="text"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-sage-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-market-green sm:w-64"
          />
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
              category === cat
                ? 'border-market-green bg-market-green text-paper'
                : 'border-sage-line bg-white text-ink-soft hover:border-market-green hover:text-ink'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonGrid />
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-24 text-center">
          <p className="font-display text-lg text-ink">Nothing matches yet</p>
          <p className="text-sm text-ink-soft">Try a different search term or category.</p>
        </div>
      ) : (
        <motion.div
          variants={gridVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          <AnimatePresence>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-sage-line bg-white">
          <div className="aspect-[4/3] animate-pulse bg-sage" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-3/4 animate-pulse rounded bg-sage" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-sage" />
          </div>
        </div>
      ))}
    </div>
  )
}
