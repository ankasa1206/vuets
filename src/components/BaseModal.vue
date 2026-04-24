<script setup lang="ts">
interface ModalProps {
  show: boolean
  title: string
  message: string
  isSuccess: boolean
}

defineProps<ModalProps>()

const emit = defineEmits<{
  (e: 'close'): void
}>()
</script>

<template>
  <Transition name="fade">
    <div
      v-if="show"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
    >
      <div class="bg-white rounded-lg shadow-sm max-w-sm w-full p-6 text-center shadow-black/5">
        <h3 class="text-xl font-bold text-gray-800 mb-2">{{ title }}</h3>
        <p class="text-gray-500 mb-8">{{ message }}</p>

        <button
          @click="emit('close')"
          :class="isSuccess ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'"
          class="w-full text-white py-3 rounded-lg font-bold transition-all active:scale-95"
        >
          Tutup
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
