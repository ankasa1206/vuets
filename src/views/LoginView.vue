<script setup lang="ts">
import { ref, reactive } from 'vue'
import axios, { AxiosError } from 'axios'
import { useRouter } from 'vue-router'
import loginImg from '@/assets/images/login.svg'
import loginMd from '@/assets/images/logind.svg'
import logo from '@/assets/images/AnimasiLogin.svg'

const router = useRouter()
const email = ref('')
const password = ref('')
const isProcessing = ref(false)
const showPassword = ref(false)

const modal = reactive({
  show: false,
  title: '',
  message: '',
  success: false,
})

const handleLogin = async () => {
  isProcessing.value = true
  try {
    const res = await axios.post('/login', {
      email: email.value,
      password: password.value,
    })

    const token = res.data.access_token

    if (token) {
      localStorage.setItem('access_token', token)
      modal.title = 'Berhasil Masuk'
      modal.message = 'Selamat datang kembali! Menuju halaman kasir...'
      modal.success = true
      modal.show = true
      setTimeout(() => {
        router.push('/kasir')
      }, 1500)
    } else {
      throw new Error('Token tidak ditemukan')
    }
  } catch (error) {
    const err = error as AxiosError<{ message: string }>
    modal.title = 'Gagal Masuk'
    modal.message = err.response?.data?.message || 'Email atau kata sandi salah.'
    modal.success = false
    modal.show = true
  } finally {
    isProcessing.value = false
  }
}
</script>

<template>
  <div
    class="relative min-h-screen flex flex-col md:flex-row md:bg-white bg-blue-200 items-center justify-center p-8 gap-4 overflow-x-hidden font-sans"
  >
    <div class="absolute inset-0 z-0 hidden md:block">
      <img :src="loginImg" alt="Desktop BG" class="w-full h-full object-cover" />
    </div>
    <div class="absolute inset-0 z-0 block md:hidden">
      <img :src="loginMd" alt="Mobile BG" class="w-full h-full object-cover" />
    </div>

    <div class="w-full md:w-1/2 flex flex-col items-center justify-center z-10">
      <h1 class="text-3xl font-black text-white tracking-tight text-center mb-2 drop-shadow-md">
        Selamat Datang
      </h1>
      <h3 class="text-xl font-serif font-bold text-white mb-4 text-center italic">
        Di Halaman Login
      </h3>

      <img
        :src="logo"
        class="w-100 max-w-xl hover:drop-shadow-2xl transition hover:scale-105 duration-300 hidden md:block"
        alt="Gambar Login"
      />

      <h2
        class="text-xl hidden md:block font-serif text-gray-800 mt-6 mb-4 text-center italic font-medium"
      >
        Kami menyediakan layanan sistem kasir terbaik
      </h2>
    </div>

    <div class="w-full md:w-1/2 flex flex-col items-center justify-center z-10">
      <div
        class="w-full max-w-md p-8 bg-white/20 backdrop-blur-lg rounded-lg md:bg-white/20 border border-white/30"
      >
        <h2 class="text-2xl font-black text-gray-800 text-center">Silahkan Masuk</h2>

        <div class="relative flex items-center py-6">
          <div class="flex-grow border-t border-gray-400"></div>
          <h3 class="text-sm font-serif text-gray-600 text-center italic px-2">
            Aplikasi Layanan Toko
          </h3>
          <div class="flex-grow border-t border-gray-400"></div>
        </div>

        <form @submit.prevent="handleLogin">
          <div class="mb-4">
            <label for="email" class="block text-xs font-bold text-gray-500 uppercase ml-1 mb-1"
              >Email</label
            >
            <input
              id="email"
              name="email"
              v-model="email"
              type="email"
              autocomplete="username"
              placeholder="Masukan Email"
              class="w-full p-4 bg-white border-2 border-gray-200 rounded-lg focus:border-blue-500 outline-none transition"
              required
            />
          </div>

          <div class="mb-4">
            <label for="password" class="block text-xs font-bold text-gray-500 uppercase ml-1 mb-1"
              >Kata Sandi</label
            >
            <div class="relative">
              <input
                id="password"
                name="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Masukkan kata sandi"
                class="w-full p-4 bg-white border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none transition pr-12"
                required
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-500 transition"
              >
                <svg
                  v-if="!showPassword"
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <svg
                  v-else
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M9.88 9.88L14.12 14.12" />
                  <path d="M2 12s3-7 10-7a9.77 9.77 0 0 1 5 1.36" />
                  <path d="M22 12s-3 7-10 7a9.77 9.77 0 0 1-5-1.36" />
                  <path d="M1 1l22 22" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <button
            type="submit"
            :disabled="isProcessing"
            class="w-full bg-blue-500 text-white font-black py-4 rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95 disabled:bg-gray-300"
          >
            {{ isProcessing ? 'Tunggu...' : 'Masuk' }}
          </button>

          <div class="relative flex items-center py-6">
            <div class="flex-grow border-t border-gray-200"></div>
            <span class="mx-4 text-gray-400 italic text-sm hover:text-red-600 tracking-widest">
              <a href="https://ankasa.cloud/">Hubungi pengembang</a></span
            >
            <div class="flex-grow border-t border-gray-200"></div>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="modal.show"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/25 backdrop-blur-sm"
    >
      <div
        class="bg-white p-8 rounded-lg max-w-sm w-full shadow-lg text-center border border-gray-100"
      >
        <h3 class="text-xl font-black mb-2" :class="modal.success ? 'text-black' : 'text-black'">
          {{ modal.title }}
        </h3>
        <p class="text-gray-600 mb-6 font-medium">{{ modal.message }}</p>
        <button @click="modal.show = false" class="w-full bg-blue-800 text-white py-3 rounded-lg">
          Tutup
        </button>
      </div>
    </div>
  </div>
</template>
