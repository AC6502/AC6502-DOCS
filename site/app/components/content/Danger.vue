<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<template>
  <div class="box box-danger"><p class="box-title"><BoxTitle :text="title ?? 'Danger'" /></p><slot /></div>
</template>
