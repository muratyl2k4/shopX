import React from 'react'
import { useLocation, Link } from 'react-router-dom'

export default function OrderConfirmation() {
  const location = useLocation()
  const order = location.state?.order

  if (!order) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">❌</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Order Found</h2>
        <p className="text-gray-600 mb-6">Please go back and try again</p>
        <Link to="/" className="btn-primary">
          Go Home
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="text-center mb-12">
        <div className="text-7xl mb-4 animate-bounce">✅</div>
        <h1 className="text-4xl font-bold text-green-600 mb-2">
          Order Confirmed!
        </h1>
        <p className="text-gray-600 text-lg">
          Thank you for your purchase
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 mb-8">
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <p className="text-sm text-gray-600 mb-1">Order ID</p>
              <p className="text-2xl font-bold text-gray-900">#{order.id}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">Order Date</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="border-t border-green-200 pt-8">
            <h3 className="font-bold text-gray-900 mb-4">Order Items</h3>
            <div className="space-y-3">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {item.product.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {item.quantity} × ${item.price}
                    </p>
                  </div>
                  <p className="font-bold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card border border-gray-200 mb-8">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
            <span className="text-lg font-semibold text-gray-900">Total Amount</span>
            <span className="text-3xl font-bold text-blue-600">
              ${order.total?.toFixed(2) || '0.00'}
            </span>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-700">
              📧 A confirmation email has been sent to your registered email address
            </p>
          </div>

          <div className="bg-yellow-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-700">
              📦 You will receive a shipment notification once your order is dispatched
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/" className="btn-primary text-center">
            🏠 Continue Shopping
          </Link>
          <Link to="/cart" className="btn-secondary text-center">
            🛒 View Cart
          </Link>
        </div>
      </div>
    </div>
  )
}
