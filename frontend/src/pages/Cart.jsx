import React, { useContext, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartContext } from '../CartContext'
import { getToken } from '../api'

export default function Cart() {
  const { cartItems, loading, error, removeFromCart, updateQuantity, fetchCart, total, itemCount } = useContext(CartContext)
  const navigate = useNavigate()
  const isLoggedIn = !!getToken()

  useEffect(() => {
    if (isLoggedIn) {
      fetchCart()
    }
  }, [isLoggedIn, fetchCart])

  if (!isLoggedIn) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🔐</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Login</h2>
        <p className="text-gray-600 mb-6">You need to login to view your cart</p>
        <Link to="/login" className="btn-primary">
          Go to Login
        </Link>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full"></div>
        </div>
        <p className="ml-4 text-gray-600">Loading cart...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800 font-medium">⚠️ {error}</p>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Cart is Empty</h2>
        <p className="text-gray-600 mb-6">Start shopping to add items to your cart</p>
        <Link to="/" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-4xl font-bold text-gray-900 mb-8">
        🛒 Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {cartItems.map(item => (
              <div key={item.id} className="card flex items-start gap-4 border border-gray-200">
                <div className="bg-gradient-to-br from-blue-100 to-purple-100 w-24 h-24 rounded-lg flex items-center justify-center flex-shrink-0">
                  <div className="text-3xl">📦</div>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {item.product.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-2">
                    Category: {item.product.category?.name}
                  </p>
                  <p className="text-blue-600 font-bold text-lg">
                    ${item.product.price}
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-2 mb-3 bg-gray-100 rounded-lg inline-flex">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-2 py-1 text-gray-600 hover:text-gray-900"
                    >
                      −
                    </button>
                    <span className="px-4 py-1 font-semibold min-w-[3rem] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-2 py-1 text-gray-600 hover:text-gray-900"
                    >
                      +
                    </button>
                  </div>

                  <p className="text-gray-700 font-semibold mb-3">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-600 hover:text-red-700 font-medium text-sm"
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card bg-blue-50 border border-blue-200 sticky top-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Order Summary
            </h3>

            <div className="space-y-3 mb-6 pb-6 border-b border-blue-200">
              <div className="flex justify-between text-gray-700">
                <span>Items ({itemCount})</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Tax</span>
                <span>$0.00</span>
              </div>
            </div>

            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-2xl font-bold text-blue-600">
                ${total.toFixed(2)}
              </span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full btn-primary text-lg font-semibold mb-3"
            >
              💳 Proceed to Checkout
            </button>

            <Link
              to="/"
              className="w-full btn-secondary text-center block"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
