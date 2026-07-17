import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import Navbar from '@/components/Navbar'
import CartDrawer from '@/components/CartDrawer'
import Landing from '@/pages/Landing'
import Storefront from '@/pages/Storefront'
import Checkout from '@/pages/Checkout'
import VendorDashboard from '@/pages/VendorDashboard'

function RequireVendor({ children }) {
  const { user } = useAuth()
  if (!user || user.role !== 'vendor') return <Navigate to="/" replace />
  return children
}

function AppShell() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <CartDrawer />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Landing />} />
        <Route path="/shop" element={<Storefront />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route
          path="/vendor"
          element={
            <RequireVendor>
              <VendorDashboard />
            </RequireVendor>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}
