<script setup lang="ts">
import { ref, onMounted, computed, reactive } from 'vue'
import axios from 'axios'
import { useTransactionStore } from '../stores/transaction'
import Navbar from '../components/Navbar.vue'
import BaseModal from '../components/BaseModal.vue'

const store = useTransactionStore()

const searchQuery = ref('')
const customerName = ref('')
const selectedCustomerId = ref<number | null>(null)
const isProcessing = ref(false)
const isCartOpen = ref(true)

const modal = reactive({
  show: false,
  title: '',
  message: '',
  success: false,
})

const filteredProducts = computed(() => {
  if (!Array.isArray(store.products)) return []

  const query = searchQuery.value.toLowerCase()
  return store.products.filter((p) => {
    return p.name.toLowerCase().includes(query)
  })
})

let searchTimeout: ReturnType<typeof setTimeout>
const handleSearchCustomer = () => {
  selectedCustomerId.value = null
  clearTimeout(searchTimeout)

  searchTimeout = setTimeout(async () => {
    if (customerName.value.trim().length >= 2) {
      try {
        await store.searchCustomers(customerName.value)
      } catch (error) {
        console.error('Pencarian pelanggan gagal:', error)
      }
    } else {
      store.customerSuggestions = []
    }
  }, 300)
}

const selectCustomer = (customer: { id: number; nama_pembeli: string }) => {
  customerName.value = customer.nama_pembeli
  selectedCustomerId.value = customer.id
  store.customerSuggestions = []
}

const handleCheckout = async () => {
  if (!selectedCustomerId.value) {
    modal.title = 'Peringatan'
    modal.message = 'Silakan pilih pelanggan terlebih dahulu.'
    modal.success = false
    modal.show = true
    return
  }

  if (store.cart.length === 0) return

  isProcessing.value = true
  try {
    const payload = {
      customer_id: selectedCustomerId.value,
      items: store.cart.map((i) => ({
        product_id: i.id,
        qty: i.qty,
      })),
    }
    await axios.post('/checkout', payload, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })

    modal.title = 'Berhasil!'
    modal.message = 'Transaksi sukses dicatat.'
    modal.success = true
    modal.show = true
    store.clearCart()
    customerName.value = ''
    selectedCustomerId.value = null
    await store.fetchProducts()
  } catch (error) {
    modal.title = 'Gagal'
    modal.success = false
    modal.show = true
    if (axios.isAxiosError(error)) {
      modal.message = error.response?.data?.message || 'Terjadi kesalahan pada server'
    } else {
      modal.message = 'Terjadi kesalahan sistem yang tidak terduga'
    }
  } finally {
    isProcessing.value = false
  }
}

onMounted(async () => {
  await store.fetchProducts()
})
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col text-slate-900">
    <Navbar />

    <main class="flex-1 flex p-4 md:p-6 gap-6 overflow-hidden relative">
      <div class="flex-1 flex flex-col gap-4 overflow-hidden">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama barang..."
            class="w-100 pl-2 pr-4 py-2 bg-slate-100 border-2 border-slate-300 rounded-lg focus:border-blue-500 outline-none transition"
          />
        </div>

        <div
          class="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col"
        >
          <div class="overflow-y-auto h-[calc(100vh-200px)]">
            <table class="w-full text-left border-collapse">
              <thead class="bg-blue-400 sticky top-0 z-10 border-b border-slate-100">
                <tr>
                  <th class="p-4 text-xs font-bold text-white uppercase tracking-widest">Produk</th>
                  <th
                    class="p-4 text-xs font-bold text-white uppercase tracking-widest text-center"
                  >
                    Stok
                  </th>
                  <th class="p-4 text-xs font-bold text-white uppercase tracking-widest text-right">
                    Harga
                  </th>
                  <th
                    class="p-4 text-xs font-bold text-white uppercase tracking-widest text-center"
                  >
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-300">
                <tr
                  v-for="p in filteredProducts"
                  :key="p.id"
                  class="hover:bg-blue-50/30 transition-colors group"
                >
                  <td class="px-5 p-2 text-slate-700 group-hover:text-blue-600">
                    {{ p.name }}
                  </td>
                  <td class="p-2 text-center">
                    <span
                      :class="
                        p.stock <= 0 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'
                      "
                      class="text-xs font-black px-2 py-1 rounded-md"
                    >
                      {{ p.stock }}
                    </span>
                  </td>
                  <td class="p-2 text-right text-slate-800">
                    Rp {{ p.price.toLocaleString('id-ID') }}
                  </td>
                  <td class="p-2 text-center">
                    <button
                      @click="store.addToCart(p)"
                      :disabled="p.stock <= 0"
                      class="bg-blue-400 text-white px-4 py-2 rounded-lg hover:bg-blue-700 hover:scale-105 disabled:bg-slate-200 disabled:text-slate-400 text-xs transition-all"
                    >
                      Pesan
                    </button>
                  </td>
                </tr>
                <tr v-if="filteredProducts.length === 0">
                  <td colspan="4" class="p-20 text-center text-slate-400 italic">
                    {{ store.isLoading ? 'Sedang memuat data...' : 'Barang tidak ditemukan' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <button
        v-if="!isCartOpen"
        @click="isCartOpen = true"
        class="fixed bottom-6 right-6 lg:hidden w-16 h-16 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center z-40"
      >
        <div class="relative">
          <span
            v-if="store.cartCount > 0"
            class="absolute -top-3 -right-3 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full border-2 border-white"
          >
            {{ store.cartCount }}
          </span>
          <span class="text-2xl"></span>
        </div>
      </button>
      <aside
        :class="isCartOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'"
        class="fixed lg:relative right-0 top-0 h-full lg:h-[calc(100vh-120px)] w-[85%] sm:w-[400px] lg:w-[420px] bg-linear-to-b from-blue-400 to-blue-200 p-6 flex flex-col z-50 transition-transform shadow-2xl lg:shadow-2xl lg:rounded-lg lg:border-ehitr"
      >
        <div class="flex justify-between items-center mb-6 shrink-0">
          <h2 class="text-xl font-bold text-slate-800">Keranjang</h2>
          <button @click="isCartOpen = false" class="lg:hidden text-white text-xl p-2">✕</button>
        </div>

        <div class="relative mb-6 shrink-0">
          <label class="text-[10px] font-black text-white uppercase mb-1 block">Pelanggan</label>
          <input
            v-model="customerName"
            @input="handleSearchCustomer"
            placeholder="Nama pembeli..."
            class="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none"
          />
          <ul
            v-if="store.customerSuggestions.length > 0"
            class="absolute z-[60] w-full bg-white border border-slate-200 mt-1 rounded-xl shadow-xl max-h-40 overflow-y-auto"
          >
            <li
              v-for="customer in store.customerSuggestions"
              :key="customer.id"
              @click="selectCustomer(customer)"
              class="p-3 hover:bg-blue-50 cursor-pointer text-sm text-slate-600 last:border-none"
            >
              {{ customer.nama_pembeli }}
            </li>
          </ul>
        </div>

        <div class="flex-1 overflow-y-auto space-y-2 custom-scrollbar">
          <div
            v-for="item in store.cart"
            :key="item.id"
            class="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-100"
          >
            <div class="flex-1 min-w-0 mr-2">
              <p class="text-sm font-bold text-slate-800 truncate">{{ item.name }}</p>
              <p class="text-xs text-slate-500">
                {{ item.qty }} x Rp {{ item.price.toLocaleString('id-ID') }}
              </p>
            </div>
            <button
              @click="store.removeFromCart(item.id)"
              class="text-red-400 hover:text-red-600 p-2 shrink-0"
            >
              ✕
            </button>
          </div>

          <div v-if="store.cart.length === 0" class="text-center py-10 opacity-30 italic text-xs">
            <p class="text-3xl mb-2"></p>
            Keranjang kosong
          </div>
        </div>

        <div class="mt-6 pt-6 border-t-2 border-dashed border-slate-100 shrink-0 bg-tranfarent">
          <div class="flex justify-between items-end mb-6">
            <span class="text-sm font-bold text-black uppercase">Total</span>
            <span class="text-2xl font-bold text-black">
              Rp {{ store.totalPrice.toLocaleString('id-ID') }}
            </span>
          </div>
          <button
            @click="handleCheckout"
            :disabled="isProcessing || store.cart.length === 0 || !selectedCustomerId"
            class="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-sm hover:bg-blue-700 disabled:bg-slate-400 transition-all shadow-lg active:scale-95"
          >
            {{ isProcessing ? 'Mohon Tunggu' : 'Bayar' }}
          </button>
        </div>
      </aside>
    </main>

    <BaseModal
      :show="modal.show"
      :title="modal.title"
      :message="modal.message"
      :is-success="modal.success"
      @close="modal.show = false"
    />
  </div>
</template>
