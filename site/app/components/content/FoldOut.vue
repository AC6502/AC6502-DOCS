<script setup lang="ts">
// Markdown's ::details, whose title is the line that opens it.
defineProps<{ title: string }>()
</script>

<template>
  <details><summary><BoxTitle :text="title" /></summary><div class="details-text"><slot /></div></details>
</template>
