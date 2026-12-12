<script setup lang="ts">
defineProps<{ code?: string; language?: string | null; filename?: string | null; highlights?: number[]; meta?: string | null; class?: string | null }>()
</script>

<template>
  <pre :class="[$props.class, { output: language === 'output' }]" tabindex="0"><slot /></pre>
</template>
