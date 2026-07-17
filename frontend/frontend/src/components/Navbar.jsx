import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBasket, Store, LogOut } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'

export default function Navbar() {
  const { totalItems, setIsOpen } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-40 border-b border-sage-line bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-market-green text-paper">
            <Store size={16} strokeWidth={2} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-ink">
            Nook<span className="text-marigold-dark">market</span>
          </span>
        </Link>

        <nav className="flex items-center gap-5">
          {user?.role === 'vendor' ? (
            <>
              <Link
                to="/vendor"
                className="text-sm font-medium text-ink-soft transition hover:text-ink"
              >
                Dashboard
              </Link>
              <button
                onClick={() => {
                  logout()
                  navigate('/')
                }}
                className="flex items-center gap-1.5 text-sm font-medium text-ink-soft transition hover:text-tomato"
              >
                <LogOut size={15} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/shop" className="text-sm font-medium text-ink-soft transition hover:text-ink">
                Shop
              </Link>
              {!user && (
                <Link to="/login" className="text-sm font-medium text-ink-soft transition hover:text-ink">
                  Vendor login
                </Link>
              )}
              <button
                onClick={() => setIsOpen(true)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-sage transition hover:bg-sage-line"
                aria-label={`Open cart, ${totalItems} items`}
              >
                <ShoppingBasket size={17} className="text-market-green" />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      key={totalItems}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                      className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-marigold px-1 text-[10px] font-semibold text-ink"
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
