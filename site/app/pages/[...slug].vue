<script setup lang="ts">
import contents from '../../data/contents.json'
import machines from '../../data/machines.json'
import { forMachine, headings, textOf, type Node } from '~/utils/tree'

definePageMeta({
  key: 'page',
  // From inside the site, "/" is the reader's own machine's Welcome page. Arriving there, the early script does this.
  middleware: (to, from) => {
    if (import.meta.client && to.path === '/' && to.path !== from.path) return navigateTo(`/${useChoices().machine.value}`, { replace: true })
  },
})

const route = useRoute()
const { machine, setMachine } = useChoices()
const pages = contents.flatMap((s) => s.pages as Page[]).filter((p) => p.path)

const place = computed(() => {
  const [, first, ...others] = route.path.replace(/\/$/, '').split('/')
  if (!first) return { id: machines.home as MachineId, path: '/' }
  return isMachine(first) ? { id: first, path: `/${others.join('/')}` } : { id: null, path: route.path.replace(/\/$/, '') }
})

const { data: found } = await useAsyncData(
  () => `page:${route.path}`,
  async () => {
    const { id, path } = place.value
    const entry = pages.find((p) => p.path === path)
    if (!entry || !!entry.machines !== !!id) return null
    const doc = await queryCollection('docs').path(path).first()
    if (!doc) return null
    const { default: updated } = await import('#build/updated.mjs')
    // the template has the title
    const value = (doc.body as unknown as { value: Node[] }).value.filter((node) => node[0] !== 'h1')
    return {
      title: titleFor({ title: doc.title, titles: entry.titles }, id ?? ''),
      bios: doc.bios,
      other: doc.other,
      path,
      updated: updated[path],
      body: { type: 'minimark', value: id ? forMachine(value, id, machines.names[id].name) : value },
    }
  },
  { watch: [() => route.path] },
)
// Keep the page that is there until the next one has arrived, so the reader's place isn't lost in between.
const page = shallowRef(found.value)
watch(found, (next) => {
  if (next) page.value = next
})
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

// The machine in the address is the reader's machine from here on.
watch(() => place.value.id, (id) => {
  if (id && import.meta.client) setMachine(id)
  else if (id) machine.value = id
}, { immediate: import.meta.server })

const onThisPage = computed(() => headings(page.value?.body.value ?? []))
const other = computed(() => pages.find((p) => p.path === page.value?.other))
const address = (p?: Page) => (p ? addressFor(p, machine.value) : '')
const at = computed(() => pages.findIndex((p) => p.path === page.value?.path))
const previous = computed(() => pages[at.value - 1])
const next = computed(() => pages[at.value + 1])

const name = (p: Page) => titleFor(p, machine.value)

const day = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })

const open = ref(false)
watch(() => route.path, () => (open.value = false))

const title = computed(() => (place.value.id ? `${page.value?.title}: the ${machines.names[place.value.id].name}` : page.value?.title))
const lede = computed(() => {
  const first = page.value?.body.value.find((n) => typeof n !== 'string' && n[0] === 'p')
  return first ? textOf(first).replace(/\s+/g, ' ').trim() : ''
})
useSeoMeta({
  title: () => (route.path === '/' ? 'AC6502 Docs' : `${title.value} · AC6502 Docs`),
  description: lede,
  ogTitle: title,
  ogDescription: lede,
  ogUrl: () => `https://docs.ac6502.org${route.path}`,
  ogSiteName: 'AC6502 Docs',
  ogType: 'website',
  ogImage: 'https://docs.ac6502.org/images/link-card.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'AC6502 Docs: the guide to the ACE, the COB, the DEV, the KIM and the VCS',
  twitterCard: 'summary_large_image',
})
useHead({ link: [{ rel: 'canonical', href: () => `https://docs.ac6502.org${route.path}` }] })
</script>

<template>
  <div class="edges columns">
    <nav aria-label="Contents" class="contents-list" :class="{ open }">
      <button type="button" class="display" :aria-expanded="open" aria-controls="contents" @click="open = !open">
        <span>Contents</span><span aria-hidden="true">{{ open ? '–' : '+' }}</span>
      </button>
      <div id="contents"><ContentsList /></div>
    </nav>
    <main
      id="page"
      class="prose"
      :data-pagefind-body="route.path === '/' ? undefined : ''"
      :data-pagefind-filter="`machine:${place.id ?? 'all'}`"
    >
      <template v-if="page">
        <h1><span data-pagefind-meta="title">{{ page.title }}</span> <BiosTag v-if="page.bios" :v="page.bios" :data-pagefind-meta="`bios:${page.bios}`" data-pagefind-ignore /></h1>
        <p v-if="page.bios && other" data-pagefind-ignore class="other" :data-not="page.bios">
          This page is for <strong>BIOS {{ page.bios }}.x</strong>. The same subject for
          <strong>BIOS {{ 3 - page.bios }}.x</strong>: <NuxtLink :to="address(other)">{{ name(other) }}</NuxtLink>.
        </p>
        <ContentRenderer :key="`${machine}${page.path}`" :value="page" :components="blocks" :prose="false" class="body" />
        <p v-if="page.updated" data-pagefind-ignore class="updated">Last updated <time :datetime="page.updated">{{ day(page.updated) }}</time></p>
        <nav aria-label="Next and previous" data-pagefind-ignore class="onward">
          <NuxtLink v-if="previous" :to="address(previous)" rel="prev"><small>Previous</small>{{ name(previous) }}</NuxtLink>
          <NuxtLink v-if="next" :to="address(next)" rel="next"><small>Next</small>{{ name(next) }}</NuxtLink>
        </nav>
      </template>
    </main>
    <aside v-if="onThisPage.length" aria-labelledby="on-this-page">
      <div>
        <b id="on-this-page" class="display">On this page</b>
        <a v-for="h in onThisPage" :key="h.id" :href="`#${h.id}`">{{ h.text }}</a>
      </div>
    </aside>
  </div>
</template>
