<script setup lang="ts">
defineProps<{ src: string; alt: string; caption?: string }>()
</script>

<template>
  <figure><img :src="src" :alt="alt" loading="lazy" decoding="async"><figcaption v-if="caption">{{ caption }}</figcaption></figure>
</template>
