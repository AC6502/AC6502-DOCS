<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<template>
  <div class="box box-info"><p class="box-title"><BoxTitle :text="title ?? 'Info'" /></p><slot /></div>
</template>
