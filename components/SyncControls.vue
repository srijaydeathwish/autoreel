<script setup>
const props = defineProps({
  offset: { type: Number, default: 0 }
})
const emit = defineEmits(['update:offset'])

const handleSlider = (e) => {
  emit('update:offset', parseFloat(e.target.value))
}
const handleInput = (e) => {
  emit('update:offset', parseFloat(e.target.value))
}
</script>

<template>
  <div class="flex items-center space-x-4 bg-gray-800/50 rounded-xl p-4 shadow mb-4">
    <label class="text-white font-semibold">Sync Offset (seconds):</label>
    <input
      type="range"
      min="-5"
      max="5"
      step="0.01"
      :value="offset"
      @input="handleSlider"
      class="w-48 accent-blue-500"
    />
    <input
      type="number"
      step="0.01"
      :value="offset"
      @input="handleInput"
      class="w-20 px-2 py-1 rounded bg-gray-900 text-white border border-gray-700"
    />
  </div>
</template> 
