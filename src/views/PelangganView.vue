<script setup lang="ts">
import { ref, onMounted, reactive, watch } from 'vue'
import axios from 'axios'
import Navbar from '@/components/Navbar.vue'
import modalCoba from '@/components/modalCoba.vue' // Import komponen modal lu

interface Customer {
  id?: number
  nama_pembeli: string
  telepon: string
  alamat: string
}

interface LaravelValidationError {
  message: string
  errors: Record<string, string[]>
}

const customers = ref<Customer[]>([])
const loading = ref<boolean>(false)
const isInitialLoading = ref(true)
const showInputModal = ref(false)

const currentPage = ref(1)
const lastPage = ref(1)
const searchQuery = ref('')

const form = reactive<Customer>({
  nama_pembeli: '',
  telepon: '',
  alamat: '',
})

const notification = reactive({
  show: false,
  title: '',
  message: '',
  type: 'success' as 'success' | 'error',
})

const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
})

const showAlert = (title: string, message: string, type: 'success' | 'error' = 'success') => {
  notification.title = title
  notification.message = message
  notification.type = type
  notification.show = true
}

const shouldShowPage = (page: number) => {
  if (page === 1 || page === lastPage.value) return true
  return Math.abs(page - currentPage.value) <= 1
}

const fetchCustomers = async (page = 1) => {
  if (isInitialLoading.value) loading.value = true
  try {
    const res = await axios.get('/customers', {
      params: { page, search: searchQuery.value },
      ...getAuthHeader(),
    })
    customers.value = res.data.data
    currentPage.value = res.data.current_page
    lastPage.value = res.data.last_page
  } catch {
    console.error('Gagal ambil data pelanggan')
  } finally {
    loading.value = false
    isInitialLoading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.nama_pembeli.trim()) {
    showAlert('Oops!', 'Nama pembeli wajib diisi!', 'error')
    return
  }

  loading.value = true
  try {
    await axios.post('/customers', form, getAuthHeader())

    form.nama_pembeli = ''
    form.telepon = ''
    form.alamat = ''
    showInputModal.value = false

    isInitialLoading.value = true
    await fetchCustomers(1)
    showAlert('Berhasil!', 'Data pelanggan telah tersimpan.', 'success')
  } catch (err) {
    let msg = 'Terjadi kesalahan sistem'
    if (axios.isAxiosError<LaravelValidationError>(err)) {
      msg = err.response?.data.message || msg
    } else if (err instanceof Error) {
      msg = err.message
    }
    showAlert('Gagal Simpan', msg, 'error')
  } finally {
    loading.value = false
  }
}

let searchTimer: ReturnType<typeof setTimeout> | undefined

watch(searchQuery, () => {
  isInitialLoading.value = true
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    fetchCustomers(1)
  }, 500)
})

onMounted(() => fetchCustomers())
</script>

<template>
  <Navbar />
  <div class="p-4 bg-slate-50 font-sans text-slate-900">
    <div class="max-w-auto mx-auto">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 class="text-3xl font-black text-slate-800 font-belanosima mb-2">Data Pelanggan</h1>
          <p class="text-slate-500 font-medium">Kelola data pembeli dan kontak toko Anda</p>
        </div>
        <button
          @click="showInputModal = true"
          class="bg-blue-400 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:bg-blue-600 transition-all shadow-lg active:scale-95"
        >
          Tambah Data
        </button>
      </div>

      <div class="relative mb-6 max-w-md">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari nama atau telepon..."
          class="w-full pl-4 py-2 bg-white border-2 border-slate-200 rounded-lg outline-none focus:border-blue-500 transition-all text-sm shadow-sm"
        />
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="bg-blue-400 text-white text-[10px] uppercase font-black tracking-widest">
              <tr>
                <th class="p-4">Nama Pelanggan</th>
                <th class="p-4">No. Telepon</th>
                <th class="p-4">Alamat Lengkap</th>
                <th class="p-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-if="loading && isInitialLoading" class="animate-pulse">
                <td colspan="4" class="p-10 text-center text-blue-500 text-lg italic">
                  Mengambil data...
                </td>
              </tr>
              <tr v-else-if="customers.length === 0">
                <td colspan="4" class="p-20 text-center text-slate-400 text-lg italic">
                  Data pelanggan tidak ditemukan.
                </td>
              </tr>
              <tr v-for="c in customers" :key="c.id" class="hover:bg-blue-50/30 transition group">
                <td class="p-3 font-bold text-slate-700 group-hover:text-blue-600 text-sm">
                  {{ c.nama_pembeli }}
                </td>
                <td class="p-3 text-slate-600 font-mono text-sm">{{ c.telepon || '-' }}</td>
                <td class="p-3 text-slate-500 text-sm max-w-xs truncate">
                  {{ c.alamat || 'Tidak ada alamat' }}
                </td>
                <td class="p-3 text-center">
                  <span
                    class="px-3 py-1 bg-green-100 text-green-600 text-[10px] font-black rounded-lg uppercase"
                    >Aktif</span
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          v-if="lastPage > 1"
          class="p-6 bg-slate-50/50 border-t border-slate-100 flex justify-center"
        >
          <div class="flex gap-1 bg-tranfarent rounded-full p-2">
            <button
              @click="fetchCustomers(currentPage - 1)"
              :disabled="currentPage === 1"
              class="w-10 h-10 flex items-center justify-center disabled:opacity-30 transition-all text-slate-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              v-for="page in lastPage"
              :key="page"
              v-show="shouldShowPage(page)"
              @click="fetchCustomers(page)"
              :class="
                currentPage === page
                  ? 'bg-blue-600 text-white shadow-lg border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200'
              "
              class="w-10 h-10 rounded-full transition-all border text-sm"
            >
              {{ page }}
            </button>
            <button
              @click="fetchCustomers(currentPage + 1)"
              :disabled="currentPage === lastPage"
              class="w-10 h-10 flex items-center justify-center disabled:opacity-30 transition-all text-slate-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <modalCoba :show="showInputModal" title="Tambah Pelanggan" @close="showInputModal = false">
      <div class="space-y-4 text-left">
        <div>
          <label class="text-[10px] text-slate-400 ml-1">Nama Pembeli</label>
          <input
            v-model="form.nama_pembeli"
            type="text"
            placeholder="Masukkan nama..."
            class="w-full p-2 bg-slate-50 border-2 border-slate-100 focus:border-blue-500 rounded-lg outline-none font-bold transition-all"
          />
        </div>
        <div>
          <label class="text-[10px] text-slate-400 ml-1">Nomor Telepon</label>
          <input
            v-model="form.telepon"
            type="text"
            placeholder="0812..."
            class="w-full p-2 bg-slate-50 border-2 border-slate-100 focus:border-blue-500 rounded-lg outline-none font-bold transition-all"
          />
        </div>
        <div>
          <label class="text-[10px] font-black uppercase text-slate-400 ml-1">Alamat</label>
          <textarea
            v-model="form.alamat"
            placeholder="Alamat lengkap..."
            class="w-full p-3 bg-slate-50 border-2 border-slate-100 focus:border-blue-500 rounded-lg outline-none font-bold transition-all"
            rows="3"
          ></textarea>
        </div>
        <div class="flex gap-3 pt-4">
          <button
            @click="showInputModal = false"
            class="flex-1 py-3 bg-red-400 text-white rounded-lg hover:bg-red-600 transition-all"
          >
            Batal
          </button>
          <button
            @click="handleSubmit"
            :disabled="loading"
            class="flex-1 bg-blue-400 text-white py-3 rounded-lg font-black hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-100"
          >
            {{ loading ? 'Proses...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </modalCoba>

    <modalCoba
      :show="notification.show"
      :title="notification.title"
      @close="notification.show = false"
    >
      <div class="text-center py-4">
        <p class="text-slate-500 mb-6 font-medium text-sm">{{ notification.message }}</p>
        <button
          @click="notification.show = false"
          :class="
            notification.type === 'success'
              ? 'bg-green-300 hover:bg-green-600'
              : 'bg-red-300 hover:bg-red-600'
          "
          class="w-full py-3 text-white font-black rounded-xl transition-all shadow-lg"
        >
          OK
        </button>
      </div>
    </modalCoba>
  </div>
</template>
