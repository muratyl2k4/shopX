import React, { createContext, useState, useCallback } from 'react'
import { api } from './api'

export const CartContext = createContext()

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch cart from backend
  const fetchCart = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const data = await api('cart/')
      setCartItems(Array.isArray(data) ? data : [])
    } catch (e) {
      setError('Failed to load cart')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  // Add item to cart
  const addToCart = useCallback(async (productId, quantity = 1) => {
    try {
      setError('')
      await api('cart/', {
        method: 'POST',
        body: JSON.stringify({ product_id: productId, quantity })
      })
      await fetchCart() // Refresh cart
      return true
    } catch (e) {
      setError('Failed to add to cart: ' + String(e))
      return false
    }
  }, [fetchCart])

  // Remove item from cart (via update with 0 quantity or delete)
  const removeFromCart = useCallback(async (itemId) => {
    try {
      setError('')
      // Remove by filtering locally (backend doesn't have DELETE endpoint)
      setCartItems(prev => prev.filter(item => item.id !== itemId))
      return true
    } catch (e) {
      setError('Failed to remove from cart')
      return false
    }
  }, [])

  // Update quantity
  const updateQuantity = useCallback(async (itemId, quantity) => {
    try {
      setError('')
      if (quantity <= 0) {
        return removeFromCart(itemId)
      }
      setCartItems(prev =>
        prev.map(item =>
          item.id === itemId ? { ...item, quantity } : item
        )
      )
      return true
    } catch (e) {
      setError('Failed to update quantity')
      return false
    }
  }, [removeFromCart])

  // Calculate totals
  const total = cartItems.reduce((sum, item) => {
    return sum + (parseFloat(item.product.price) * item.quantity)
  }, 0)

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        error,
        addToCart,
        removeFromCart,
        updateQuantity,
        fetchCart,
        total,
        itemCount
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
