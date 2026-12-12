<script setup lang="ts">
// A box's title is plain text, but for `code`.
const props = defineProps<{ text: string }>()
const parts = computed(() => props.text.split('`'))
</script>

<template>
  <template v-for="(part, n) in parts" :key="n"><code v-if="n % 2">{{ part }}</code><template v-else>{{ part }}</template></template>
</template>
