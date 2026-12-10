import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { createCssVariablesTheme } from '@shikijs/core'
import { defineConfig } from 'vitepress'

// `aliases` earns its place on 6502asm: VitePress's snippet-import syntax reads
// the leading digits of `{6502asm}` as a line-highlight range and is left
// asking for a language called `asm`, so a snippet needs a name that starts
// with a letter.
function loadGrammar(name: string, aliases: string[] = []) {
  const path = fileURLToPath(new URL(`./languages/${name}.tmLanguage.json`, import.meta.url))
  return { ...JSON.parse(readFileSync(path, 'utf-8')), aliases }
}

const BIOS_VERSION: string = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../data/boot.json', import.meta.url)), 'utf-8')
).version.string

// Where the site actually answers from. `base` alone is enough for anything the
// browser resolves, but a link preview is assembled by a scraper on someone
// else's machine, and Open Graph requires those URLs absolute — a path-only
// `og:image` is simply dropped. Everything social below is built from this.
const BASE = '/6502-DOCS/'
const SITE = `https://acwright.github.io${BASE}`
const OG_CARD = `${SITE}images/og-card.png`

// The legacy edition: BIOS 1.6 and the TMS9918A, frozen at `/v1/`.
const V1 = `${SITE}v1/`

/**
 * Pages and cards this edition no longer has, and where each one went.
 *
 * The Monitor and F18A mode belong to BIOS 1.6 and the TMS9918A, and their
 * pages now live only in the v1 edition. Their old addresses are linked from
 * outside this site — the BIOS 1.x README links the Monitor chapter — so each
 * one answers with a small page that sends the reader to its v1 copy, rather
 * than a 404. The stubs are written into the build after it finishes, so they
 * are in no sidebar and no search index, and the link checker follows each one
 * to its v1 page.
 */
const RETIRED: Record<string, string> = {
  'using/monitor.html': 'using/monitor',
  'f18a/index.html': 'f18a/',
  'f18a/unlocking.html': 'f18a/unlocking',
  'f18a/color.html': 'f18a/color',
  'f18a/sprites.html': 'f18a/sprites',
  'f18a/scrolling.html': 'f18a/scrolling',
  'f18a/bitmap.html': 'f18a/bitmap',
  'f18a/gpu.html': 'f18a/gpu',
  'f18a/registers.html': 'f18a/registers',
  'cards/monitor-reference.html': 'cards/monitor-reference.html',
  'cards/f18a-registers.html': 'cards/f18a-registers.html'
}

function retiredStub(target: string) {
  return [
    '<!doctype html>',
    '<html lang="en-US">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="robots" content="noindex">',
    `<link rel="canonical" href="${target}">`,
    `<meta http-equiv="refresh" content="0; url=${target}">`,
    '<title>Moved to the v1 edition</title>',
    '</head>',
    '<body>',
    `<p>This page describes BIOS 1.6 and the TMS9918A, and it now lives in the <a href="${target}">v1 edition</a> of this guide.</p>`,
    '</body>',
    '</html>',
    ''
  ].join('\n')
}

export default defineConfig({
  title: 'ACE Documentation',
  description:
    "The user's and programmer's guide to the ACE — a whole 65C02 computer on one board.",
  lang: 'en-US',
  base: BASE,
  cleanUrls: true,
  lastUpdated: true,

  buildEnd({ outDir }) {
    for (const [file, path] of Object.entries(RETIRED)) {
      const out = join(outDir, file)
      mkdirSync(dirname(out), { recursive: true })
      writeFileSync(out, retiredStub(V1 + path))
    }
  },

  // Default to light regardless of the OS preference: the ACE itself is black
  // text on a white screen, and the site's first impression should match the
  // machine's. Still a real toggle — a reader who picks dark keeps it on their
  // next visit, via the usual `vitepress-theme-appearance` localStorage key.
  appearance: { initialValue: 'light' } as any,

  // Branding migrated from AC6502-ASSETS in Phase 2, sized out by
  // `scripts/build-icons.mjs`. Entries in `head` are emitted verbatim, so they
  // carry `base` by hand; `themeConfig.logo` does not.
  head: [
    // The .ico is the hand-pixeled 16×16 from ASSETS, kept as the fallback for
    // anything that still asks for one by that name. Browsers that understand
    // the PNGs prefer them, which is what puts a sharp icon on a retina tab.
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: `${BASE}icons/favicon-32.png` }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: `${BASE}icons/favicon-16.png` }],
    ['link', { rel: 'icon', href: `${BASE}favicon.ico`, sizes: '16x16' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: `${BASE}icons/apple-touch-icon.png` }],

    // The manifest is what makes "Add to Dock" treat this as its own app rather
    // than one more page on `acwright.github.io` — see build-icons.mjs.
    ['link', { rel: 'manifest', href: `${BASE}site.webmanifest` }],
    ['meta', { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#1b1b1f', media: '(prefers-color-scheme: dark)' }],

    // Everything on the card except the title, the description and the URL,
    // which are per-page and set in `transformHead` below.
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'ACE Documentation' }],
    ['meta', { property: 'og:image', content: OG_CARD }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'ACE Documentation — a whole 65C02 computer on one board' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: OG_CARD }]
  ],

  /**
   * The head tags that differ page to page.
   *
   * Without these a scraper falls back to `<title>` and `<meta description>`,
   * which is not terrible, but `og:url` is what makes a share of
   * `/basic/loops` say it is that page rather than the site in general.
   */
  transformHead({ pageData, siteData, description }) {
    const path = pageData.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')

    // The home page's own title is "Welcome", which says nothing as the
    // headline of a shared link — and `/` is the URL that gets shared most.
    const title = path === '' ? siteData.title : pageData.title || siteData.title

    return [
      ['link', { rel: 'canonical', href: SITE + path }],
      ['meta', { property: 'og:url', content: SITE + path }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description || siteData.description }]
    ]
  },

  // No landing page: `/` renders docs/index.md directly, using the default
  // doc layout (no `layout: home`), so the sidebar is visible from first paint.
  rewrites: {
    'index.md': 'index.md'
  },

  markdown: {
    // Grayscale-only code blocks: token colors come from CSS variables
    // defined in theme/style.css, not from a hard-coded color theme.
    theme: createCssVariablesTheme({ name: 'grayscale', variablePrefix: '--shiki-' }),
    languages: [loadGrammar('basic'), loadGrammar('6502asm', ['ca65', 'asm'])],

    // The cards under `public/cards/` are standalone pages, not VitePress
    // routes. Their `.html` paths are not in VitePress's asset-extension list,
    // so the SPA router treats a card link as an inbound page link, calls
    // `preventDefault()`, and client-side routes to a page that does not exist
    // — the card never opens. The router skips any link carrying a `target`,
    // so marking these `_self` restores a plain full-page navigation in the
    // same tab, which is what the prose tells the reader to expect ("use your
    // browser's back button to come back").
    //
    // The attribute has to go on *after* VitePress's own link rule has run:
    // that rule is what prepends `base`, and it skips any link that already
    // carries a `target`. Setting the attribute first silently costs every
    // card link its `/6502-DOCS/` prefix — the same broken-link bug in a new
    // spot. So let it rewrite the href on the token, then add the attribute
    // and render the token again.
    config(md) {
      const isCardLink = (href: string) => /(?:^|\/)cards\/.+\.html(?:[#?]|$)/.test(href)
      const renderLink =
        md.renderer.rules.link_open ??
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const href = tokens[idx].attrGet('href')
        const rendered = renderLink(tokens, idx, options, env, self)
        if (!href || !isCardLink(href)) return rendered

        tokens[idx].attrSet('target', '_self')
        return self.renderToken(tokens, idx, options)
      }
    }
  },

  themeConfig: {
    // Three wordmark variants shipped from ASSETS: `logo` is white glyphs on
    // transparent, `logo-bow` black glyphs on a white plate, `logo-wob` white on
    // a black plate. The plated `wob` reads as a cramped chip at nav height, so
    // each theme takes the variant whose plate matches its paper and disappears.
    logo: { light: '/images/logo-bow.png', dark: '/images/logo.png' },

    // Which edition this is, and the way to the other one. The BIOS 1.6 edition
    // is frozen with a banner of its own that links back here, so the menu is
    // what a reader with a TMS9918A machine needs on every page of this one.
    nav: [
      { text: 'Guide', link: '/' },
      {
        text: `BIOS ${BIOS_VERSION}`,
        items: [
          { text: `BIOS ${BIOS_VERSION} · 6502-PICOVDP`, link: '/' },
          { text: 'BIOS v1.6 · TMS9918A', link: V1, target: '_self' }
        ]
      }
    ],

    sidebar: [
      {
        text: 'Introduction',
        collapsed: true,
        items: [
          { text: 'Welcome', link: '/' },
          { text: 'The ACE', link: '/the-ace' }
        ]
      },
      {
        text: 'Getting Started',
        collapsed: true,
        items: [
          { text: 'Setting up', link: '/getting-started/setup' },
          { text: 'First power-on', link: '/getting-started/first-boot' },
          { text: 'Your first ten minutes', link: '/getting-started/first-ten-minutes' },
          { text: "When something's wrong", link: '/getting-started/troubleshooting' }
        ]
      },
      {
        text: 'Using the ACE',
        collapsed: true,
        items: [
          { text: 'The keyboard', link: '/using/keyboard' },
          { text: 'Sound and video', link: '/using/sound-and-video' },
          { text: 'Storage', link: '/using/storage' },
          { text: 'Serial and a terminal', link: '/using/serial' },
          { text: 'The emulator', link: '/using/emulator' },
          { text: 'On a PicoCalc', link: '/using/picocalc' }
        ]
      },
      {
        text: 'Programming in BASIC',
        collapsed: true,
        items: [
          { text: 'Where to start', link: '/basic/' },
          { text: 'Typing it in', link: '/basic/typing-it-in' },
          { text: 'Numbers and variables', link: '/basic/numbers-and-variables' },
          { text: 'Showing things', link: '/basic/print' },
          { text: 'Asking questions', link: '/basic/input' },
          { text: 'Making decisions', link: '/basic/decisions' },
          { text: 'Going around again', link: '/basic/loops' },
          { text: 'Subroutines', link: '/basic/subroutines' },
          { text: 'Arrays', link: '/basic/arrays' },
          { text: 'Working with words', link: '/basic/strings' },
          { text: 'Lists in the program', link: '/basic/data' },
          { text: 'Your own functions', link: '/basic/functions' },
          { text: 'Sound and video', link: '/basic/sound-and-video' },
          { text: 'Graphics', link: '/basic/graphics' },
          { text: 'Sticks and keys', link: '/basic/controls' },
          { text: 'Saving your work', link: '/basic/files' },
          { text: 'Time and memory that lasts', link: '/basic/clock' },
          { text: 'Reaching the machine', link: '/basic/machine' },
          { text: 'When it goes wrong', link: '/basic/debugging' },
          { text: 'Programs worth typing', link: '/basic/projects' }
        ]
      },
      {
        text: 'BASIC Reference',
        collapsed: true,
        items: [
          { text: 'Every keyword', link: '/basic/reference' },
          { text: 'Every error message', link: '/basic/errors' },
          { text: 'What BASIC does with your memory', link: '/basic/inside' }
        ]
      },
      {
        text: 'Cross-Development',
        collapsed: true,
        items: [
          { text: 'Where to start', link: '/crossdev/' },
          { text: 'Why cross-develop', link: '/crossdev/why' },
          { text: 'Installing cc65', link: '/crossdev/cc65' },
          { text: 'The tool belt', link: '/crossdev/tools' },
          { text: 'Starting from a template', link: '/crossdev/templates' },
          { text: 'The Makefile', link: '/crossdev/makefile' },
          { text: 'The linker config', link: '/crossdev/linker' },
          { text: 'Build, run, repeat', link: '/crossdev/build-run-loop' },
          { text: 'Debugging', link: '/crossdev/debugging' },
          { text: 'Testing your program', link: '/crossdev/testing' },
          { text: 'Onto real hardware', link: '/crossdev/to-hardware' },
          { text: 'BASIC from your editor', link: '/crossdev/basic' },
          { text: 'Driving the machine from an agent', link: '/crossdev/agents' }
        ]
      },
      {
        text: 'Programming in Assembly',
        collapsed: true,
        items: [
          { text: 'Where to start', link: '/assembly/' },
          { text: 'The 65C02', link: '/assembly/65c02' },
          { text: 'Registers and addressing', link: '/assembly/registers' },
          { text: 'The instruction set', link: '/assembly/instructions' },
          { text: 'The memory map', link: '/assembly/memory-map' },
          { text: 'The Kernal', link: '/assembly/kernal' },
          { text: 'Hello world', link: '/assembly/hello' },
          { text: 'Console in and out', link: '/assembly/console' },
          { text: 'The screen', link: '/assembly/video' },
          { text: 'The graphics modes', link: '/assembly/graphics' },
          { text: 'Layers and sprites', link: '/assembly/layers' },
          { text: 'Sound', link: '/assembly/sound' },
          { text: 'The keyboard and the sticks', link: '/assembly/input' },
          { text: 'Files on the card', link: '/assembly/storage' },
          { text: 'The serial port', link: '/assembly/serial' },
          { text: 'The clock', link: '/assembly/clock' },
          { text: 'Interrupts', link: '/assembly/interrupts' },
          { text: "What's fitted", link: '/assembly/detection' },
          { text: 'Writing a cartridge', link: '/assembly/cartridges' },
          { text: 'Bigger cartridges', link: '/assembly/flash-carts' },
          { text: 'BASIC and machine code', link: '/assembly/basic-interop' },
          { text: 'Banked RAM', link: '/assembly/banking' },
          { text: 'Idioms and speed', link: '/assembly/idioms' },
          { text: 'Worked projects', link: '/assembly/projects' }
        ]
      },
      {
        text: 'Add-ons',
        collapsed: true,
        items: [{ text: 'The KIM keypad', link: '/addons/kim' }]
      },
      // A section of one, so it is the link rather than a group holding a
      // single entry — a chevron that only ever opens onto its own title is
      // just a second click on the way to the same page.
      { text: 'Software', link: '/software/' },
      {
        text: 'Reference',
        collapsed: true,
        items: [
          { text: 'Printable cards', link: '/reference/' },
          { text: 'The character set', link: '/reference/character-set' },
          { text: 'Connectors', link: '/reference/connectors' },
          { text: 'The keyboard matrix', link: '/reference/keyboard-matrix' },
          { text: 'The keypad map', link: '/reference/keypad-map' },
          { text: 'Glossary', link: '/reference/glossary' }
        ]
      },
      {
        text: 'The Rest of the Family',
        collapsed: true,
        items: [
          { text: 'Overview', link: '/family/' },
          { text: 'COB', link: '/family/cob' },
          { text: 'DEV', link: '/family/dev' },
          { text: 'VCS', link: '/family/vcs' }
        ]
      }
    ],

    socialLinks: [{ icon: 'github', link: 'https://github.com/acwright/6502-DOCS' }],

    search: {
      provider: 'local'
    },

    footer: {
      // Which firmware this manual describes is a fact about the machine, and
      // the one thing a reader with an older ROM needs in order to know why a
      // page and their screen disagree. Read from the fact base rather than
      // typed, so it cannot be the last place on the site still saying v1.4.
      message: `Written for BIOS ${BIOS_VERSION}. Released under the MIT License.`,
      copyright: 'Copyright © A.C. Wright Design'
    }
  }
})
