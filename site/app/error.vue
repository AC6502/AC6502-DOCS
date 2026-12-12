<script setup lang="ts">
// An address that isn't there, reached from inside the site. From outside, the server sends pages/not-found.vue.
defineProps<{ error: { statusCode: number } }>()
useSeoMeta({ title: 'Page Not Found · AC6502 Docs', robots: 'noindex' })
</script>

<template>
  <SiteFrame><NotFound /></SiteFrame>
</template>
