<script setup lang="ts">
defineProps<{ href?: string }>()
</script>

<template>
  <PageLink :to="href ?? ''"><slot /></PageLink>
</template>
