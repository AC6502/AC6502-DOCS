import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { createCssVariablesTheme } from 'shiki/core'
import { addressFor } from './app/utils/address'
import contents from './data/contents.json'
import machines from './data/machines.json'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// The two grammars are the ones today's guide uses. A fence or a listing can call the assembler's by any of its names.
const grammar = (file: string, name: string) => ({
  ...JSON.parse(readFileSync(here(`../docs/.vitepress/languages/${file}.tmLanguage.json`), 'utf8')),
  name,
})

// What a page takes in besides its own text. Nuxt Content parses a page again when this changes, and not only the page.
const inputs = createHash('sha256')
for (const folder of ['../data', '../samples', './data', './modules', './app/utils', './app/components/content'])
  for (const file of readdirSync(here(folder), { recursive: true, withFileTypes: true }))
    if (file.isFile()) inputs.update(readFileSync(`${file.parentPath}/${file.name}`))

// Every address, by name. A page that changes with the machine has one for each.
const addresses = contents
  .flatMap((section) => section.pages as { path?: string; machines?: boolean }[])
  .filter((page) => page.path)
  .flatMap((page) => (page.machines ? machines.order : ['']).map((id) => addressFor(page, id)))

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  modules: ['@nuxt/content'],

  css: [
    '@fontsource/inter/latin-400.css',
    '@fontsource/inter/latin-500.css',
    '@fontsource/inter/latin-600.css',
    '@fontsource/inter/latin-700.css',
    '~/assets/css/main.css',
  ],

  vite: {
    plugins: [tailwindcss()],
    server: { fs: { allow: [here('..')] } },
  },

  content: {
    experimental: { sqliteConnector: 'native' },
    renderer: { anchorLinks: false },
    build: {
      markdown: {
        ...{ inputs: inputs.digest('hex') },
        highlight: {
          theme: { default: createCssVariablesTheme({ name: 'ink', variablePrefix: '--code-' }) as never },
          langs: [
            grammar('basic', 'basic'),
            grammar('6502asm', 'asm'),
            grammar('6502asm', 'ca65'),
            'sh',
            'make',
            'json',
          ],
        },
      },
    },
  },

  runtimeConfig: {
    public: { buildYear: String(new Date().getFullYear()) },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en-US' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0a0a0a' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icons/favicon-32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/icons/favicon-16.png' },
        { rel: 'icon', href: '/favicon.ico', sizes: '16x16' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/icons/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/BebasNeue-Regular.woff2', crossorigin: '' },
      ],
    },
  },

  nitro: {
    // The pictures, fonts and icons stay where today's guide keeps them until it is replaced.
    publicAssets: [{ dir: here('../docs/public'), baseURL: '/' }],
    prerender: {
      routes: ['/', ...addresses, '/not-found', '/sitemap.xml', '/robots.txt'],
      crawlLinks: true,
      failOnError: true,
      autoSubfolderIndex: false,
    },
  },
})
