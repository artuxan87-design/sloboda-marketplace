'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartProduct {
  id: string
  name: string
  price: number
  unit: string
  mainImage: string | null
  seller: {
    id: string
    farmName: string
  }
}

export interface CartItem {
  id: string
  productId: string
  quantity: number
  product: CartProduct
}

interface CartState {
  items: CartItem[]
  isLoading: boolean
  isOpen: boolean
  totalItems: number
  totalPrice: number
  setItems: (items: CartItem[]) => void
  addItem: (item: CartItem) => void
  updateItem: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
  setLoading: (loading: boolean) => void
  toggleCart: () => void
  openCart: () => void
  closeCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      isOpen: false,
      totalItems: 0,
      totalPrice: 0,

      setItems: (items) =>
        set({
          items,
          totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
          totalPrice: items.reduce(
            (sum, item) => sum + item.product.price * item.quantity,
            0
          ),
        }),

      addItem: (item) => {
        const items = get().items
        const existingIndex = items.findIndex(
          (i) => i.productId === item.productId
        )

        let newItems: CartItem[]
        if (existingIndex >= 0) {
          newItems = items.map((i, idx) =>
            idx === existingIndex
              ? { ...i, quantity: i.quantity + item.quantity }
              : i
          )
        } else {
          newItems = [...items, item]
        }

        set({
          items: newItems,
          totalItems: newItems.reduce((sum, item) => sum + item.quantity, 0),
          totalPrice: newItems.reduce(
            (sum, item) => sum + item.product.price * item.quantity,
            0
          ),
        })
      },

      updateItem: (productId, quantity) => {
        const items = get().items
        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }

        const newItems = items.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        )

        set({
          items: newItems,
          totalItems: newItems.reduce((sum, item) => sum + item.quantity, 0),
          totalPrice: newItems.reduce(
            (sum, item) => sum + item.product.price * item.quantity,
            0
          ),
        })
      },

      removeItem: (productId) => {
        const items = get().items.filter((i) => i.productId !== productId)
        set({
          items,
          totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
          totalPrice: items.reduce(
            (sum, item) => sum + item.product.price * item.quantity,
            0
          ),
        })
      },

      clearCart: () =>
        set({
          items: [],
          totalItems: 0,
          totalPrice: 0,
        }),

      setLoading: (loading) => set({ isLoading: loading }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      openCart: () => set({ isOpen: true }),

      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: 'sloboda-cart',
      partialize: (state) => ({
        items: state.items,
        totalItems: state.totalItems,
        totalPrice: state.totalPrice,
      }),
    }
  )
)

// API functions for cart
export const cartApi = {
  async fetchCart() {
    const response = await fetch('/api/cart')
    if (!response.ok) throw new Error('Failed to fetch cart')
    return response.json()
  },

  async addToCart(productId: string, quantity: number = 1) {
    const response = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity }),
    })
    if (!response.ok) throw new Error('Failed to add to cart')
    return response.json()
  },

  async updateQuantity(productId: string, quantity: number) {
    const response = await fetch('/api/cart', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity }),
    })
    if (!response.ok) throw new Error('Failed to update cart')
    return response.json()
  },

  async removeFromCart(productId: string) {
    const response = await fetch(`/api/cart?productId=${productId}`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to remove from cart')
    return response.json()
  },

  async clearCart() {
    const response = await fetch('/api/cart', {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error('Failed to clear cart')
    return response.json()
  },
}
