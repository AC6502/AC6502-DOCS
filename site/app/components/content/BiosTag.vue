<script setup lang="ts">
defineProps<{ v: number | string }>()
</script>

<template>
  <span class="bios-tag" :data-only="v">BIOS {{ v }}.x</span>
</template>
