<script setup lang="ts">
defineProps<{
  show: boolean
  title: string
}>()

defineEmits(['close'])
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/5 backdrop-blur-sm"
  >
    <div class="bg-white w-full max-w-md rounded-tr-3xl rounded-bl-3xl overflow-hidden">
      <div class="p-6 border-b border-slate-100 bg-blue-500 flex justify-center items-center">
        <h3 class="text-xl font-black text-center text-slate-800">{{ title }}</h3>
        <button @click="$emit('close')" class="text-slate-400 flex items-end hover:white">✕</button>
      </div>

      <div class="p-6">
        <slot />
      </div>
    </div>
  </div>
</template>
