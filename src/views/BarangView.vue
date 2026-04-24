<script setup lang="ts">
import { ref, onMounted, reactive, watch } from 'vue'
import axios, { AxiosError } from 'axios'
import Navbar from '@/components/Navbar.vue'
import modalCoba from '@/components/modalCoba.vue'

interface Product {
  id?: number
  name: string
  stock: number
  price: number
}

interface LaravelValidationError {
  message: string
  errors: Record<string, string[]>
}

const products = ref<Product[]>([])
const loading = ref(false)
const showModal = ref(false)
const searchQuery = ref('')

const modalNotif = reactive({
  show: false,
  title: '',
  message: '',
  success: false,
})

const modalConfirm = reactive({
  show: false,
  targetId: null as number | null,
})

const form = reactive<Product>({
  name: '',
  stock: 0,
  price: 0,
})

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` },
})

const openNotif = (title: string, message: string, success: boolean) => {
  modalNotif.title = title
  modalNotif.message = message
  modalNotif.success = success
  modalNotif.show = true
}

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await axios.get(`/products?all=true&search=${searchQuery.value}`, getAuthHeader())
    products.value = Array.isArray(res.data) ? res.data : res.data.data
  } catch {
    console.error('Gagal memuat data produk')
  } finally {
    loading.value = false
  }
}

watch(
  () => form.name,
  (newName) => {
    const existing = products.value.find((p) => p.name.toLowerCase() === newName.toLowerCase())
    if (existing) {
      form.price = existing.price
    }
  },
)

const saveProduct = async () => {
  if (!form.name || form.price <= 0) {
    openNotif('Peringatan', 'Nama dan Harga harus diisi dengan benar!', false)
    return
  }

  loading.value = true
  try {
    await axios.post('/products', form, getAuthHeader())
    form.name = ''
    form.stock = 0
    form.price = 0
    showModal.value = false
    await fetchProducts()
    openNotif('Berhasil', 'Data produk berhasil disimpan', true)
  } catch (err) {
    const error = err as AxiosError<LaravelValidationError>
    openNotif('Gagal', error.response?.data.message || 'Gagal menyimpan data', false)
  } finally {
    loading.value = false
  }
}

const triggerDelete = (id: number | undefined) => {
  if (!id) return
  modalConfirm.targetId = id
  modalConfirm.show = true
}

const confirmDelete = async () => {
  if (!modalConfirm.targetId) return

  try {
    await axios.delete(`/products/${modalConfirm.targetId}`, getAuthHeader())
    modalConfirm.show = false
    await fetchProducts()
    openNotif('Berhasil', 'Produk berhasil dihapus', true)
  } catch {
    openNotif('Gagal', 'Gagal menghapus produk', false)
  } finally {
    modalConfirm.targetId = null
  }
}

watch(searchQuery, () => {
  fetchProducts()
})

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <Navbar />
  <div class="p-4 bg-slate-50 font-sans text-slate-900">
    <div class="max-auto mx-auto">
      <div class="flex flex-col md:flex-row justify-between items-end mb-4 gap-4">
        <div class="w-full md:w-1/2">
          <h1 class="text-3xl font-black text-slate-800 font-belanosima mb-6">Stok Barang</h1>
          <div class="relative">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari nama barang..."
              class="w-full pr-2 py-3 bg-white border-2 border-slate-200 rounded-lg outline-none focus:border-blue-500 transition-all text-sm"
            />
          </div>
        </div>

        <button
          @click="showModal = true"
          class="bg-blue-400 text-white px-3 py-3 rounded-lg text-sm shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all"
        >
          + Tambah Barang
        </button>
      </div>

      <div
        class="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col"
      >
        <div class="overflow-y-auto max-h-[350px] scrollbar-thin scrollbar-thumb-slate-200">
          <table class="w-full text-left border-collapse relative">
            <thead
              class="sticky top-0 bg-white z-10 shadow-sm text-white text-[10px] uppercase font-black tracking-widest"
            >
              <tr>
                <th class="p-4 bg-blue-400 backdrop-blur-md">Produk</th>
                <th class="p-4 text-center bg-blue-400 backdrop-blur-md">Stok</th>
                <th class="p-4 text-right bg-blue-400 backdrop-blur-md">Harga</th>
                <th class="p-4 text-center bg-blue-400 backdrop-blur-md">Opsi</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-slate-100 text-sm">
              <tr v-if="loading && products.length === 0">
                <td colspan="4" class="p-20 text-center text-blue-500 text-lg italic">
                  Memuat data stok...
                </td>
              </tr>

              <tr v-else-if="products.length === 0">
                <td colspan="4" class="p-20 text-center text-slate-400 text-lg italic">
                  Barang tidak ditemukan.
                </td>
              </tr>

              <tr
                v-else
                v-for="item in products"
                :key="item.id"
                class="group hover:bg-blue-50/30 transition"
              >
                <td class="font-bold px-6 text-slate-700">{{ item.name }}</td>
                <td class="text-center">
                  <span :class="item.stock <= 5 ? 'text-red-500 font-black' : 'text-slate-600'">
                    {{ item.stock }}
                  </span>
                </td>
                <td class="text-right font-black text-slate-800">
                  Rp {{ item.price.toLocaleString('id-ID') }}
                </td>
                <td class="text-center">
                  <button
                    @click="triggerDelete(item.id)"
                    class="W h-10 m-0.5 bg-red-400 p-2 rounded-lg hover:bg-red-600 text-white transition-colors"
                  >
                    Hapus
                  </button>
                  <modalCoba
                    :show="modalConfirm.show"
                    title="Konfirmasi Hapus"
                    @close="modalConfirm.show = false"
                  >
                    <div class="text-center">
                      <p class="text-slate-600 mb-6 font-medium">
                        Apakah Anda yakin ingin menghapus produk ini? Tindakan ini tidak dapat
                        dibatalkan.
                      </p>

                      <div class="flex gap-3">
                        <button
                          @click="modalConfirm.show = false"
                          class="flex-1 py-3 bg-blue-400 hover:bg-blue-600 rounded-lg font-bold text-white"
                        >
                          Batal
                        </button>
                        <button
                          @click="confirmDelete"
                          class="flex-1 py-3 bg-red-400 hover:bg-red-600 text-white rounded-lg font-bold transition-all"
                        >
                          Ya, Hapus!
                        </button>
                      </div>
                    </div>
                  </modalCoba>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          class="p-4 bg-slate-50 border-t border-slate-100 text-[10px] font-bold text-slate-400 uppercase text-center tracking-widest"
        >
          Menampilkan {{ products.length }} item barang
        </div>
      </div>
    </div>

    <modalCoba :show="showModal" title="Tambah Barang" @close="showModal = false">
      <p class="text-xs text-slate-500 mb-6 font-medium">
        Jika nama barang sama, stok akan otomatis ditambahkan.
      </p>

      <div class="space-y-4 text-left">
        <div>
          <label
            class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-1"
            >Nama Barang</label
          >
          <input
            v-model="form.name"
            type="text"
            class="w-full p-2 bg-slate-50 rounded-lg outline-none border-2 border-slate-300 focus:border-blue-500 transition-all font-bold"
          />
          <p
            v-if="products.some((p) => p.name.toLowerCase() === form.name.toLowerCase())"
            class="text-[10px] text-orange-500 font-bold mt-2 ml-1"
          >
            !Barang terdaftar. Stok baru akan ditambahkan ke stok lama.
          </p>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label
              class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-1"
              >Stok</label
            >
            <input
              v-model.number="form.stock"
              type="number"
              class="w-full p-2 bg-slate-50 rounded-lg outline-none border-2 border-slate-300 focus:border-blue-500 transition-all font-bold"
            />
          </div>
          <div>
            <label
              class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block ml-1"
              >Harga</label
            >
            <input
              v-model.number="form.price"
              type="number"
              class="w-full p-2 bg-slate-50 rounded-lg outline-none border-2 border-slate-300 focus:border-blue-500 transition-all font-bold"
            />
          </div>
        </div>
      </div>

      <div class="flex gap-3 mt-8">
        <button
          @click="showModal = false"
          class="flex-1 py-4 bg-red-400 rounded-lg hover:bg-red-600 hover:scale-105 text-white text-xs tracking-widest transition-all"
        >
          Batal
        </button>
        <button
          @click="saveProduct"
          :disabled="loading"
          class="flex-1 bg-blue-400 text-white py-4 rounded-lg text-xs tracking-widest hover:bg-blue-600 hover:scale-105 disabled:opacity-50 transition-all"
        >
          {{ loading ? 'Proses...' : 'Simpan' }}
        </button>
      </div>
    </modalCoba>

    <modalCoba :show="modalNotif.show" :title="modalNotif.title" @close="modalNotif.show = false">
      <div class="text-center py-4">
        <p class="text-slate-600 font-medium mb-6">{{ modalNotif.message }}</p>
        <button
          @click="modalNotif.show = false"
          class="w-full bg-blue-500 text-white py-3 rounded-lg font-bold"
        >
          Tutup
        </button>
      </div>
    </modalCoba>
  </div>
</template>

<style scoped>
.scrollbar-thin::-webkit-scrollbar {
  width: 6px;
}
.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}
.scrollbar-thin::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}
</style>
