import { motion, AnimatePresence } from 'framer-motion'
import { X, Minus, Plus, Trash2, ShoppingBasket } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '@/context/CartContext'

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, setQuantity, removeItem, totalPrice } = useCart()
  const navigate = useNavigate()

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 bg-ink/40"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col bg-paper shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-sage-line px-5 py-4">
              <h2 className="font-display text-lg font-semibold text-ink">Your basket</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-sage"
                aria-label="Close cart"
              >
                <X size={18} />
              </button>
            </div>

            <div className="thin-scroll flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <ShoppingBasket size={32} className="text-sage-line" />
                  <p className="text-sm text-ink-soft">Your basket is empty. Go find something fresh.</p>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  {items.map(({ product, quantity }) => (
                    <motion.li
                      key={product.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex gap-3"
                    >
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-16 w-16 flex-shrink-0 rounded-xl object-cover"
                      />
                      <div className="flex flex-1 flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-medium leading-tight text-ink">{product.name}</span>
                          <button
                            onClick={() => removeItem(product.id)}
                            className="text-ink-soft transition hover:text-tomato"
                            aria-label={`Remove ${product.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 rounded-full border border-sage-line px-1">
                            <button
                              onClick={() => setQuantity(product.id, quantity - 1)}
                              className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-sage"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-4 text-center text-xs font-medium">{quantity}</span>
                            <button
                              onClick={() => setQuantity(product.id, Math.min(quantity + 1, product.stock))}
                              disabled={quantity >= product.stock}
                              className="flex h-6 w-6 items-center justify-center rounded-full transition hover:bg-sage disabled:opacity-30"
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-market-green">
                            ₹{product.price * quantity}
                          </span>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-sage-line px-5 py-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-ink-soft">Subtotal</span>
                  <span className="font-display text-xl font-semibold text-ink">₹{totalPrice}</span>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false)
                    navigate('/checkout')
                  }}
                  className="w-full rounded-full bg-market-green py-3 text-sm font-semibold text-paper transition hover:bg-market-green-light"
                >
                  Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
