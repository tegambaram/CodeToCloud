import { motion } from 'framer-motion'
import { Plus, Check } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '@/context/CartContext'

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
}

export default function ProductCard({ product }) {
  const { addItem, items } = useCart()
  const [justAdded, setJustAdded] = useState(false)
  const inCart = items.find((i) => i.product.id === product.id)?.quantity ?? 0

  const outOfStock = product.stock === 0
  const lowStock = product.stock > 0 && product.stock <= 5

  function handleAdd() {
    if (outOfStock || inCart >= product.stock) return
    addItem(product)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 900)
  }

  return (
    <motion.article
      variants={cardVariants}
      className="group flex flex-col overflow-hidden rounded-2xl border border-sage-line bg-white transition-shadow hover:shadow-[0_8px_24px_-12px_rgba(31,77,61,0.25)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sage">
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/50">
            <span className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink">
              Out of stock
            </span>
          </div>
        )}
        {lowStock && (
          <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-tomato-soft px-2.5 py-1">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tomato opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-tomato" />
            </span>
            <span className="text-[11px] font-medium text-tomato">Only {product.stock} left</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-medium leading-snug text-ink">{product.name}</h3>
        </div>
        <p className="line-clamp-2 text-xs text-ink-soft">{product.description}</p>

        <div className="mt-3 flex items-center justify-between">
          <span className="font-display text-lg font-semibold text-market-green">
            ₹{product.price}
          </span>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleAdd}
            disabled={outOfStock || inCart >= product.stock}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-market-green text-paper transition disabled:cursor-not-allowed disabled:bg-sage-line disabled:text-ink-soft"
            aria-label={`Add ${product.name} to cart`}
          >
            {justAdded ? (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                <Check size={16} />
              </motion.span>
            ) : (
              <Plus size={16} />
            )}
          </motion.button>
        </div>
        {inCart > 0 && (
          <span className="text-[11px] font-medium text-market-green-light">{inCart} in cart</span>
        )}
      </div>
    </motion.article>
  )
}
