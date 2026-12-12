<script setup lang="ts">
defineProps<{ src: string; alt: string; caption?: string; narrow?: boolean }>()
</script>

<template>
  <figure :class="{ narrow }"><img :src="src" :alt="alt" loading="lazy" decoding="async"><figcaption v-if="caption">{{ caption }}</figcaption></figure>
</template>
