<script setup lang="ts">
import contents from '../../data/contents.json'

const { machine } = useChoices()
const route = useRoute()
const sections = contents as { title: string; pages: Page[] }[]
const address = (page: Page) => addressFor(page, machine.value)
const here = (page: Page) => !!page.path && (route.path === page.path || (!!page.machines && isMachine(route.path.split('/')[1]) && route.path === addressFor(page, route.path.split('/')[1]!)))
</script>

<template>
  <details v-for="(section, n) in sections" :key="section.title" class="section" :open="n === 0 || section.pages.some(here)">
    <summary class="display">{{ section.title }}</summary>
    <ul>
      <li v-for="page in section.pages" :key="page.title">
        <NuxtLink v-if="page.path" :to="address(page)" :aria-current="here(page) ? 'page' : undefined" :data-only="page.bios">
          {{ titleFor(page, machine) }} <BiosTag v-if="page.bios" :v="page.bios" />
        </NuxtLink>
        <span v-else class="unwritten">{{ page.title }} <BiosTag v-if="page.bios" :v="page.bios" /></span>
      </li>
    </ul>
  </details>
</template>
