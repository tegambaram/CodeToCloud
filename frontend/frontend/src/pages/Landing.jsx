import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { ArrowRight, Store, ShoppingBasket } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export default function Landing() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-5 pb-20 pt-14 md:pt-20">
      <Hero />
      <AuthPanel />
    </div>
  )
}

function Hero() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="grid items-center gap-10 md:grid-cols-2"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-medium text-market-green">
          Live in your neighborhood
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink md:text-5xl">
          The stall down your street, now a tap away.
        </h1>
        <p className="mt-4 max-w-md text-ink-soft">
          Nookmarket connects local vendors with customers next door — real-time
          stock, no waiting, no middlemen taking a cut of the neighborhood.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            to="/shop"
            className="flex items-center gap-2 rounded-full bg-market-green px-5 py-3 text-sm font-semibold text-paper transition hover:bg-market-green-light"
          >
            <ShoppingBasket size={16} /> Start shopping
          </Link>
          <a
            href="#auth"
            className="flex items-center gap-2 rounded-full border border-sage-line px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sage"
          >
            <Store size={16} /> I'm a vendor
          </a>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="grid grid-cols-2 gap-3"
      >
        {[
          'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1518843875459-f738682238a6?w=500&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=500&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1506617564039-2f3b650b7010?w=500&auto=format&fit=crop&q=60',
        ].map((src, i) => (
          <motion.img
            key={src}
            src={src}
            alt=""
            className={`h-full w-full rounded-2xl object-cover ${i === 0 ? 'col-span-2 aspect-[2/1]' : 'aspect-square'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.08 }}
          />
        ))}
      </motion.div>
    </motion.section>
  )
}

function AuthPanel() {
  const [role, setRole] = useState('customer')
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    await login(email, password, role)
    setLoading(false)
    navigate(role === 'vendor' ? '/vendor' : '/shop')
  }

  return (
    <motion.section
      id="auth"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5 }}
      className="mx-auto w-full max-w-sm rounded-2xl border border-sage-line bg-white p-6"
    >
      <div className="mb-5 flex rounded-full bg-sage p-1">
        {['customer', 'vendor'].map((r) => (
          <button
            key={r}
            onClick={() => setRole(r)}
            className={`flex-1 rounded-full py-2 text-sm font-medium capitalize transition ${
              role === r ? 'bg-market-green text-paper' : 'text-ink-soft'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="email"
          required
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-xl border border-sage-line bg-paper px-4 py-2.5 text-sm outline-none transition focus:border-market-green"
        />
        <input
          type="password"
          required
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-xl border border-sage-line bg-paper px-4 py-2.5 text-sm outline-none transition focus:border-market-green"
        />
        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex items-center justify-center gap-2 rounded-full bg-marigold py-3 text-sm font-semibold text-ink transition hover:bg-marigold-dark disabled:opacity-60"
        >
          {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          {!loading && <ArrowRight size={15} />}
        </button>
      </form>

      <button
        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
        className="mt-4 w-full text-center text-xs text-ink-soft transition hover:text-ink"
      >
        {mode === 'login' ? "New here? Create an account" : 'Already have an account? Log in'}
      </button>
    </motion.section>
  )
}
