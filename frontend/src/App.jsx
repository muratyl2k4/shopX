import React, { useState, useContext } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { getToken, setToken } from './api'
import { CartProvider, CartContext } from './CartContext'
import Login from './pages/Login'
import Register from './pages/Register'
import ProductList from './pages/ProductList'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'

function NavBar() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!getToken())
  const { itemCount } = useContext(CartContext)
  const navigate = useNavigate()

  const handleLogout = () => {
    setToken(null)
    setIsLoggedIn(false)
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-2xl font-bold text-blue-600 hover:text-blue-700 transition">
              🛍️ ShopX
            </Link>
            <div className="hidden md:flex gap-6">
              <Link to="/" className="text-gray-700 hover:text-blue-600 transition font-medium">
                Products
              </Link>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            {isLoggedIn && (
              <Link to="/cart" className="relative">
                <button className="text-2xl hover:scale-110 transition">
                  🛒
                  {itemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </button>
              </Link>
            )}
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="btn-secondary"
              >
                Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <NavBar />

        {/* Main Content */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/login" element={<Login onLogin={() => window.location.reload()} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation" element={<OrderConfirmation />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-gray-900 text-gray-300 mt-16">
          <div className="max-w-6xl mx-auto px-4 py-8 text-center">
            <p>&copy; 2025 ShopX. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </CartProvider>
  )
}


