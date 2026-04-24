import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

interface Product {
  id: number
  name: string
  stock: number
  price: number
}

interface CartItem extends Product {
  qty: number
}

interface Customer {
  id: number
  nama_pembeli: string
}

export const useTransactionStore = defineStore('transaction', () => {
  const products = ref<Product[]>([])
  const cart = ref<CartItem[]>([])
  const customerSuggestions = ref<Customer[]>([])
  const isLoading = ref(false)

  const totalPrice = computed(() =>
    cart.value.reduce((total, item) => total + item.price * item.qty, 0),
  )

  const cartCount = computed(() => cart.value.reduce((total, item) => total + item.qty, 0))

  const getAuthHeader = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem('access_token')}`,
      Accept: 'application/json',
    },
  })

  const fetchProducts = async () => {
    isLoading.value = true
    try {
      const res = await axios.get('/products', getAuthHeader())

      const rawData = res.data.data ? res.data.data : res.data

      products.value = Array.isArray(rawData) ? rawData : []
    } catch (error) {
      console.error('Gagal mengambil produk:', error)
      products.value = []
    } finally {
      isLoading.value = false
    }
  }

  const searchCustomers = async (query: string) => {
    if (!query.trim() || query.trim().length < 2) {
      customerSuggestions.value = []
      return
    }
    try {
      const res = await axios.get(`/customers/search?q=${query}`, getAuthHeader())
      customerSuggestions.value = res.data
    } catch (error) {
      customerSuggestions.value = []
      throw error
    }
  }

  const addToCart = (product: Product) => {
    const existingItem = cart.value.find((item) => item.id === product.id)

    if (existingItem) {
      if (existingItem.qty < product.stock) {
        existingItem.qty++
      } else {
        alert(`Stok ${product.name} sudah mencapai batas maksimum!`)
      }
    } else {
      if (product.stock > 0) {
        cart.value.push({ ...product, qty: 1 })
      } else {
        alert('Produk ini sedang habis stok.')
      }
    }
  }

  const removeFromCart = (productId: number) => {
    cart.value = cart.value.filter((item) => item.id !== productId)
  }

  const clearCart = () => {
    cart.value = []
    customerSuggestions.value = []
  }

  return {
    products,
    cart,
    customerSuggestions,
    isLoading,
    totalPrice,
    cartCount,
    fetchProducts,
    searchCustomers,
    addToCart,
    removeFromCart,
    clearCart,
  }
})
