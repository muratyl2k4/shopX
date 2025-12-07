import React, { useEffect, useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, getToken } from '../api'
import { CartContext } from '../CartContext'

export default function ProductList() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { addToCart } = useContext(CartContext)
  const navigate = useNavigate()
  const isLoggedIn = !!getToken()

  useEffect(() => {
    setLoading(true)
    api('products/')
      .then(data => {
        setItems(Array.isArray(data) ? data : [])
        setError('')
      })
      .catch(e => {
        setError('Failed to load products: ' + String(e))
        setItems([])
      })
      .finally(() => setLoading(false))
  }, [])

  const handleAddToCart = async (productId, productName) => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    const success = await addToCart(productId, 1)
    if (success) {
      alert(`✅ ${productName} added to cart!`)
    } else {
      alert('❌ Failed to add to cart')
    }
  }

  return (
    <div>
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          🛒 Shop Products
        </h1>
        <p className="text-gray-600 text-lg">
          Discover our amazing collection of products
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
          <p className="text-red-800 font-medium">⚠️ {error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center min-h-96">
          <div className="animate-spin">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full"></div>
          </div>
          <p className="ml-4 text-gray-600">Loading products...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500 text-lg">No products available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(product => (
            <div key={product.id} className="card group">
              <div className="mb-4 bg-gradient-to-br from-blue-100 to-purple-100 h-48 rounded-lg flex items-center justify-center">
                <div className="text-4xl">📦</div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition">
                {product.name}
              </h3>
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {product.description || 'High quality product'}
              </p>
              <div className="flex justify-between items-center mb-4 border-t border-gray-200 pt-4">
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    ${product.price}
                  </p>
                  <p className="text-xs text-gray-500">
                    Category: <span className="font-medium text-gray-700">{product.category?.name || 'N/A'}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Stock</p>
                  <p className={`text-lg font-bold ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {product.stock} pcs
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleAddToCart(product.id, product.name)}
                disabled={product.stock === 0}
                className={`w-full btn font-medium ${
                  product.stock > 0
                    ? 'btn-primary'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {product.stock > 0 ? '🛒 Add to Cart' : 'Out of Stock'}
              </button>
            </div>
          ))}
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-12 text-center p-6 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-gray-700">
            Total products: <span className="font-bold text-blue-600 text-lg">{items.length}</span>
          </p>
        </div>
      )}
    </div>
  )
}


