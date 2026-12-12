<script setup lang="ts">
import contents from '../../data/contents.json'

type Page = { title: string; path?: string; machines?: boolean; bios?: number }
const { machine } = useChoices()
const route = useRoute()
const sections = contents as { title: string; pages: Page[] }[]
const address = (page: Page) => (page.machines ? `/${machine.value}${page.path}` : page.path!)
const here = (page: Page) => !!page.path && (route.path === page.path || route.path === `/${route.path.split('/')[1]}${page.path}`)
</script>

<template>
  <details v-for="(section, n) in sections" :key="section.title" class="section" :open="n === 0 || section.pages.some(here)">
    <summary class="display">{{ section.title }}</summary>
    <ul>
      <li v-for="page in section.pages" :key="page.title">
        <NuxtLink v-if="page.path" :to="address(page)" :aria-current="here(page) ? 'page' : undefined" :data-only="page.bios">
          {{ page.title }} <BiosTag v-if="page.bios" :v="page.bios" />
        </NuxtLink>
        <span v-else class="unwritten">{{ page.title }} <BiosTag v-if="page.bios" :v="page.bios" /></span>
      </li>
    </ul>
  </details>
</template>
