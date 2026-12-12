<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<template>
  <div class="box box-warning"><p class="box-title"><BoxTitle :text="title ?? 'Warning'" /></p><slot /></div>
</template>
