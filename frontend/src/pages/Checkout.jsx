import React, { useContext, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CartContext } from '../CartContext'
import { api, getToken } from '../api'

export default function Checkout() {
  const { cartItems, total, fetchCart } = useContext(CartContext)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const isLoggedIn = !!getToken()

  if (!isLoggedIn) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🔐</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Login</h2>
        <p className="text-gray-600 mb-6">You need to login to checkout</p>
        <Link to="/login" className="btn-primary">
          Go to Login
        </Link>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Cart is Empty</h2>
        <p className="text-gray-600 mb-6">Add items before checking out</p>
        <Link to="/" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    )
  }

  async function handleCheckout() {
    if (cartItems.length === 0) {
      setError('Cart is empty')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await api('orders/checkout/', {
        method: 'POST',
        body: JSON.stringify({})
      })

      setSuccess(true)
      await fetchCart() // Clear cart

      setTimeout(() => {
        navigate('/order-confirmation', { state: { order: response } })
      }, 2000)
    } catch (e) {
      setError('Checkout failed: ' + String(e))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4 animate-bounce">✅</div>
        <h2 className="text-2xl font-bold text-green-600 mb-2">Order Placed!</h2>
        <p className="text-gray-600 mb-6">Redirecting to confirmation...</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-4xl font-bold text-gray-900 mb-8">
        💳 Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Review */}
        <div className="lg:col-span-2">
          <div className="card border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              Order Review
            </h3>

            <div className="space-y-4 mb-8 pb-8 border-b border-gray-200">
              {cartItems.map(item => (
                <div key={item.id} className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-gray-900">{item.product.name}</p>
                    <p className="text-sm text-gray-600">
                      {item.quantity} × ${item.product.price}
                    </p>
                  </div>
                  <p className="font-bold text-gray-900">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 rounded-lg p-6 mb-8">
              <h4 className="font-bold text-gray-900 mb-4">Shipping Address</h4>
              <p className="text-gray-700">
                📍 Shipping will be arranged after order confirmation
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800 font-medium">⚠️ {error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Checkout Summary */}
        <div className="lg:col-span-1">
          <div className="card bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 sticky top-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Order Total
            </h3>

            <div className="space-y-4 mb-6 pb-6 border-b border-blue-200">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span className="text-green-600 font-semibold">Free</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Tax</span>
                <span>$0.00</span>
              </div>
            </div>

            <div className="flex justify-between items-center mb-8">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-3xl font-bold text-blue-600">
                ${total.toFixed(2)}
              </span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed text-lg font-semibold mb-3"
            >
              {loading ? '⏳ Processing...' : '✅ Complete Order'}
            </button>

            <Link
              to="/cart"
              className="w-full btn-secondary text-center block"
            >
              Back to Cart
            </Link>

            <div className="mt-6 pt-6 border-t border-blue-200">
              <p className="text-xs text-gray-600 text-center">
                🔒 Your payment information is secure
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
