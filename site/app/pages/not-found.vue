<script setup lang="ts">
// The server's 404.html (npm run generate copies it). The address the reader asked for stays in the address bar.
useSeoMeta({ title: 'Page Not Found · AC6502 Docs', robots: 'noindex' })
useHead({ script: [{ innerHTML: 'window.asked=location.href', tagPriority: 'critical' }] })
onMounted(() => {
  const { asked } = window as { asked?: string }
  if (asked && new URL(asked).pathname !== '/not-found') setTimeout(() => history.replaceState(history.state, '', asked))
})
</script>

<template>
  <NotFound />
</template>
