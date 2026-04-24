<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Logo from '@/assets/images/logo.svg'

const router = useRouter()
const isMenuOpen = ref(false)

const handleLogout = () => {
  localStorage.removeItem('access_token')
  delete axios.defaults.headers.common['Authorization']

  router.push('/')
}

const menus = [
  { name: 'Kasir', path: '/kasir' },
  { name: 'Laporan', path: '/reports' },
  { name: 'Data Produk', path: '/produk' },
  { name: 'Pelanggan', path: '/customers' },
]
</script>

<template>
  <nav
    class="bg-linear-to-r from-blue-200 to-blue-400 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-3 sticky top-0 z-50"
  >
    <div class="max-w-7xl mx-auto flex justify-between items-center">
      <div class="flex items-center gap-10">
        <h1
          class="text-2xl font-black text-blue-600 tracking-tighter flex items-center gap-2 cursor-pointer"
          @click="router.push('/kasir')"
        >
          <div class="bg-white text-white p-1 rounded-lg h-10 w-10">
            <img :src="Logo" alt="POS Logo" class="w-full h-full" />
          </div>
          WEB<span class="text-slate-800">POS</span>
        </h1>

        <div class="hidden lg:flex gap-1">
          <router-link
            v-for="menu in menus"
            :key="menu.path"
            :to="menu.path"
            class="px-4 py-2 rounded-lg text-sm font-bold text-slate-500 hover:text-blue-600 transition-all"
            active-class="bg-blue-50 !text-blue-600"
          >
            {{ menu.name }}
          </router-link>
        </div>
      </div>

      <div class="flex items-center gap-3 md:gap-6">
        <div class="hidden sm:flex items-center gap-3 border-r pr-6 border-slate-200"></div>

        <button
          @click="handleLogout"
          class="flex items-center gap-2 bg-white hover:bg-red-50 text-slate-400 hover:text-red-600 px-4 py-2 rounded-full border border-slate-200 hover:border-red-100 transition-all font-bold text-xs uppercase tracking-widest"
        >
          <span class="hidden md:block">Keluar</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>

        <button
          @click="isMenuOpen = !isMenuOpen"
          class="lg:hidden p-2 text-slate-600 bg-slate-100 rounded-xl"
        >
          <svg
            v-if="!isMenuOpen"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <line x1="4" x2="20" y1="12" />
            <line x1="4" x2="20" y1="6" />
            <line x1="4" x2="20" y1="18" />
          </svg>
          <svg
            v-else
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <line x1="18" x2="6" y1="6" />
            <line x1="6" x2="18" y1="18" />
          </svg>
        </button>
      </div>
    </div>

    <Transition name="slide">
      <div v-if="isMenuOpen" class="lg:hidden mt-4 pb-4 space-y-1">
        <router-link
          v-for="menu in menus"
          :key="menu.path"
          :to="menu.path"
          @click="isMenuOpen = false"
          class="block px-4 py-3 rounded-xl text-base font-black text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-all"
          active-class="bg-blue-50 !text-blue-600"
        >
          {{ menu.name }}
        </router-link>
      </div>
    </Transition>
  </nav>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>
