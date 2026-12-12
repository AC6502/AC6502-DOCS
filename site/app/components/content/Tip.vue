<script setup lang="ts">
defineProps<{ title?: string }>()
</script>

<template>
  <div class="box box-tip"><p class="box-title"><BoxTitle :text="title ?? 'Tip'" /></p><slot /></div>
</template>
