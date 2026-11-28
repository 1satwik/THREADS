import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import HomePage from './pages/HomePage'
import ShopPage from './pages/ShopPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import CartPage from './pages/CartPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AdminDashboard from './pages/AdminDashboard'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      {/* AuthProvider wraps everything so any component can call useAuth().
          It sits outside CartProvider so auth state is available everywhere,
          including future checkout flows that will need both. */}
      <AuthProvider>
        <CartProvider>
          <div className="app">
            <Navbar />
            <main>
              <Routes>
                {/* ── Public routes — no login required ── */}
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* ── Protected routes — login required ──────────────────────
                    ProtectedRoute checks isAuthenticated.
                    If the user is not logged in they are sent to /login,
                    with the current URL saved so they come back after signing in.

                    /checkout is a placeholder — CheckoutPage will be built later.
                    We protect it now so the guard is already in place. */}
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      {/* Temporary placeholder until CheckoutPage is built */}
                      <section style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
                        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 500 }}>
                          Checkout
                        </h1>
                        <p style={{ color: 'var(--ink-muted)', marginTop: '1rem' }}>
                          Coming soon — you are logged in and this route is protected. ✅
                        </p>
                      </section>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
