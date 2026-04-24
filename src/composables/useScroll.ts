import { ref, onMounted } from 'vue'

export function useScroll() {
  const scrolly = ref(0)
  
  const handleScroll = () => {
    scrolly.value = window.scrollY
  }

  onMounted(() => {
    window.addEventListener('scroll', handleScroll)
  })

  // Kita kembalikan variabelnya agar bisa dipakai di Navbar.vue
  return { scrolly }
}