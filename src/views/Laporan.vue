<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import axios, { AxiosError } from 'axios'
import Navbar from '@/components/Navbar.vue'
import * as XLSX from 'xlsx'

interface Transaction {
  id: number
  customer_name: string
  total_price: number
  created_at: string
}

const reports = ref<Transaction[]>([])
const loading = ref(false)
const currentPage = ref(1)
const totalPages = ref(1)

const filters = reactive({
  startDate: '',
  endDate: '',
  Search: '',
})

const shouldShowPage = (page: number) => {
  if (totalPages.value <= 3) return true
  if (currentPage.value === 1) return page <= 3
  if (currentPage.value === totalPages.value) return page >= totalPages.value - 2
  return page >= currentPage.value - 1 && page <= currentPage.value + 1
}

const fetchReports = async (page = 1) => {
  loading.value = true
  currentPage.value = page
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get('/reports', {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        page: page,
        start_date: filters.startDate,
        end_date: filters.endDate,
        search: filters.Search,
      },
    })

    if (res.data.data) {
      reports.value = res.data.data
      totalPages.value = res.data.last_page
    } else {
      reports.value = Array.isArray(res.data) ? res.data : []
      totalPages.value = 1
    }
  } catch (error) {
    const err = error as AxiosError
    console.error('Gagal memuat laporan:', err.message)
    reports.value = []
  } finally {
    loading.value = false
  }
}

const exportToExcel = () => {
  if (reports.value.length === 0) return alert('Tidak ada data untuk di-export')

  const dataExport = reports.value.map((r) => ({
    'ID Transaksi': `#${r.id}`,
    'Nama Customer': r.customer_name || 'Tanpa Nama',
    'Waktu Penjualan': formatDate(r.created_at),
    'Total Bayar': r.total_price,
  }))

  const worksheet = XLSX.utils.json_to_sheet(dataExport)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan')
  XLSX.writeFile(workbook, `Laporan_Penjualan_${new Date().getTime()}.xlsx`)
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(() => fetchReports())
</script>
<template>
  <Navbar />
  <div class="p-4 bg-slate-50 font-spectral">
    <div class="max-w-auto mx-auto">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 class="text-3xl font-black text-slate-800 font-belanosima">Laporan Penjualan</h1>
          <p class="text-sm text-slate-500">Riwayat transaksi kasir real-time</p>
        </div>

        <div class="flex gap-3">
          <button
            @click="exportToExcel"
            class="bg-emerald-400 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm transition flex items-center gap-2 shadow-lg shadow-emerald-100"
          >
            Export Data
          </button>
          <button
            @click="fetchReports(1)"
            :disabled="loading"
            class="bg-blue-400 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm transition disabled:bg-slate-300"
          >
            {{ loading ? 'Memuat...' : 'Refresh' }}
          </button>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 items-end bg-tranparent p-2">
        <div class="flex-[2] min-w-[250px]">
          <label
            class="text-[10px] font-black text-slate-400 uppercase mb-2 block ml-1 tracking-widest"
          >
            Cari Pelanggan
          </label>
          <div class="relative">
            <input
              type="text"
              v-model="filters.Search"
              placeholder="Nama Pelanggan"
              @keyup.enter="fetchReports(1)"
              class="w-full p-2 pl-4 bg-slate-50 border-2 border-slate-400 rounded-lg focus:border-blue-500 focus:bg-white outline-none font-bold transition-all placeholder:font-medium placeholder:text-slate-300"
            />
          </div>
        </div>

        <div class="flex-1 min-w-[160px]">
          <label
            class="text-[10px] font-black text-slate-400 uppercase mb-2 block ml-1 tracking-widest"
          >
            Dari Tanggal
          </label>
          <input
            type="date"
            v-model="filters.startDate"
            class="w-full p-2 bg-slate-50 border-2 border-slate-400 rounded-lg focus:border-blue-500 focus:bg-white outline-none font-bold text-slate-600 transition-all"
          />
        </div>

        <div class="flex-1 min-w-[160px]">
          <label
            class="text-[10px] font-black text-slate-400 uppercase mb-2 block ml-1 tracking-widest"
          >
            Sampai Tanggal
          </label>
          <input
            type="date"
            v-model="filters.endDate"
            class="w-full p-2 bg-slate-50 border-2 border-slate-400 rounded-lg focus:border-blue-500 focus:bg-white outline-none font-bold text-slate-600 transition-all"
          />
        </div>

        <button
          @click="fetchReports(1)"
          class="h-11 bg-blue-500 text-white px-8 rounded-lg font-black hover:bg-blue-800 transition-all active:scale-95 shadow-lg shadow-slate-200 flex items-center justify-center font-spectral gap-2"
        >
          <span>Filter</span>
        </button>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-blue-400 text-white uppercase text-[10px] font-black tracking-widest">
                <th class="p-4 border-b">ID Transaksi</th>
                <th class="p-4 border-b">Customer</th>
                <th class="p-4 border-b">Waktu Penjualan</th>
                <th class="p-4 border-b text-right">Total Bayar</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-50">
              <tr v-if="loading">
                <td colspan="4" class="p-20 text-center text-blue-500 font-lg italic animate-pulse">
                  Sedang memuat laporan...
                </td>
              </tr>

              <template v-else>
                <tr
                  v-for="report in reports"
                  :key="report.id"
                  class="hover:bg-blue-50/50 transition group"
                >
                  <td class="p-2 text-sm font-mono text-slate-400">#{{ report.id }}</td>
                  <td class="p-2">
                    <span
                      class="font-bold text-slate-700 group-hover:text-blue-600 transition-colors"
                    >
                      {{ report.customer_name || 'Tanpa Nama' }}
                    </span>
                  </td>
                  <td class="p-2 text-slate-500 text-sm italic">
                    {{ formatDate(report.created_at) }}
                  </td>
                  <td class="p-2 text-right font-black text-slate-800">
                    <span class="text-blue-600 text-xs font-bold mr-1">Rp</span>
                    {{ (report.total_price || 0).toLocaleString('id-ID') }}
                  </td>
                </tr>

                <tr v-if="reports?.length === 0">
                  <td colspan="4" class="p-20 text-center text-slate-400 italic">
                    Belum ada data transaksi tersimpan.
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <div class="mt-auto border-t border-slate-200 bg-white rounded-b-2xl overflow-hidden">
          <div v-if="totalPages > 1" class="p-2 bg-slate-50 flex justify-center items-center gap-3">
            <div class="flex gap-1 bg-white rounded-full p-2">
              <button
                @click="fetchReports(currentPage - 1)"
                :disabled="currentPage === 1"
                class="w-10 h-10 flex items-center justify-center bg-tranfarent disabled:opacity-30 disabled:cursor-not-allowed transition-all"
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
                v-for="page in totalPages"
                :key="page"
                v-show="shouldShowPage(page)"
                @click="fetchReports(page)"
                :class="
                  currentPage === page
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 border-blue-600'
                    : 'bg-white text-slate-600 hover:bg-blue-50 border-slate-200'
                "
                class="w-10 h-10 rounded-full transition-all border text-sm"
              >
                {{ page }}
              </button>

              <button
                @click="fetchReports(currentPage + 1)"
                :disabled="currentPage === totalPages"
                class="w-10 h-10 flex items-center justify-center bg-tranfarent disabled:opacity-30 disabled:cursor-not-allowed transition-all"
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
    </div>
  </div>
</template>
