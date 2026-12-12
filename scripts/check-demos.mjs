#!/usr/bin/env node
// Press every button on the site that starts an emulator, and read the address of the frame it opens.
//
//   npm run demos                 # every page, for a reader who has chosen each BIOS
//   npm run demos -- keyboard     # pages with this in their address
//
// The address is made when the button is pressed, so neither the build nor the link check ever sees it. A demo must run
// the program printed above it, start it by itself unless the page says run: false, and fit the video card of the BIOS
// that the program, the page or the reader has chosen.
//
// It needs `npm run build` first, and Google Chrome, which it drives over the DevTools protocol. $CHROME can name
// another Chromium. Nothing outside the built site is loaded.

import { spawn } from 'node:child_process'
import { existsSync, globSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { sideBySide } from './lib/machine.mjs'
import { BIOS1, EMULATOR_CARD, chromePath } from './preflight.mjs'

const ROOT = resolve(fileURLToPath(import.meta.url), '../..')
const OUT = join(ROOT, 'site/.output/public')
const PORT = Number(process.env.DEMOS_PORT ?? 3017)
const SITE = `http://localhost:${PORT}`
const TABS = 6

const json = (path) => JSON.parse(readFileSync(join(ROOT, path), 'utf-8'))
const { programs } = json('data/embeds.json')
const frames = [json('data/emulator.json').web.frame, json('data/kimulator.json').web.frame]
const machines = json('site/data/machines.json').order
const pageBios = new Map(json('site/data/contents.json').flatMap((s) => s.pages).map((p) => [p.path, p.bios]))
// The programs a page leaves for the reader to start.
const waits = new Set(
  globSync('site/content/**/*.md', { cwd: ROOT }).flatMap((file) =>
    [...readFileSync(join(ROOT, file), 'utf-8').matchAll(/^ *:{2,}emulator\n *---\n([^]*?)\n *---$/gm)]
      .filter(([, props]) => /^ *run: false$/m.test(props))
      .map(([, props]) => /^ *sample: "?([^"\n]+)"?$/m.exec(props)[1])
  )
)

/** Start something, and resolve with what it printed once that matches. */
function started(child, stream, pattern) {
  return new Promise((done, fail) => {
    let text = ''
    child[stream].on('data', (data) => {
      text += data
      const match = pattern.exec(text)
      if (match) done(match)
    })
    child.on('error', fail)
    child.on('exit', (code) => fail(new Error(`${child.spawnfile} exited with ${code}: ${text.trim()}`)))
  })
}

/** Chrome's DevTools protocol, on one socket for every tab. */
async function connect(address) {
  const socket = new WebSocket(address)
  await new Promise((done, fail) => Object.assign(socket, { onopen: done, onerror: () => fail(new Error('Chrome did not answer')) }))
  const waiting = new Map()
  const errors = new Map()
  let last = 0
  socket.onmessage = ({ data }) => {
    const { id, result, error, method, params, sessionId } = JSON.parse(data)
    if (method === 'Runtime.exceptionThrown') {
      const { text, exception } = params.exceptionDetails
      errors.get(sessionId)?.push(exception?.description ?? text)
    }
    if (!waiting.has(id)) return
    const { done, fail } = waiting.get(id)
    waiting.delete(id)
    error ? fail(new Error(error.message)) : done(result)
  }
  const call = (method, params = {}, sessionId) =>
    new Promise((done, fail) => {
      waiting.set(++last, { done, fail })
      socket.send(JSON.stringify({ id: last, method, params, sessionId }))
    })
  return { call, errors }
}

// Runs in the page. It presses until every button has become a frame, because a press before the page is ready does
// nothing, and reads them once they have stopped changing.
async function pressAll() {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const all = [...document.querySelectorAll('.emulator-frame')]
  let before = ''
  for (let n = 0; n < 100; n++) {
    for (const frame of all) frame.querySelector('button')?.click()
    await wait(100)
    const now = all.map((frame) => frame.querySelector('iframe')?.src ?? '')
    if (now.every(Boolean) && now.join() === before) break
    before = now.join()
  }
  return {
    bios: Number(document.documentElement.dataset.bios),
    frames: all.map((frame) => ({
      src: frame.querySelector('iframe')?.src,
      label: frame.querySelector('button')?.textContent ?? frame.querySelector('iframe')?.title
    }))
  }
}

/** What is wrong with the frame one button opened. */
function problems(src, page, chosen) {
  if (!src) return ['pressing the button opens nothing']
  const url = new URL(src)
  const of = frames.indexOf(url.origin + url.pathname)
  if (of < 0) return [`it opens ${url.origin}${url.pathname}, which is neither emulator`]
  const found = []
  if (url.searchParams.get('origins') !== SITE) found.push(`origins is ${url.searchParams.get('origins')}, not this site`)
  if (of === 1) return found

  const prg64 = url.searchParams.get('prg64')
  const [name, program] = Object.entries(programs).find(([, p]) => p.prg64 === prg64) ?? []
  if (prg64 !== null && !name) found.push('its program is not one in data/embeds.json')

  const typed = url.searchParams.get('autotype')
  if (name && waits.has(name) && typed) found.push(`${name} starts by itself, and the page says run: false`)
  if (name && !waits.has(name) && typed !== 'RUN\r') found.push(`${name} does not start by itself: it types ${JSON.stringify(typed)}`)

  const line = program?.bios ?? pageBios.get(page) ?? chosen
  const card = line === 1 ? BIOS1.card : EMULATOR_CARD
  if (url.searchParams.get('vdp') !== card) {
    found.push(`${name ?? 'it'} is for BIOS ${line}.x, on the ${card}, and gets the ${url.searchParams.get('vdp')}`)
  }
  return found
}

async function main() {
  if (!existsSync(join(OUT, 'index.html'))) throw new Error('there is no built site yet: run npm run build first')
  const filters = process.argv.slice(2).filter((a) => !a.startsWith('--'))
  const pages = globSync('**/*.html', { cwd: OUT })
    .filter((file) => /class="[^"]*\bemulator-frame\b/.test(readFileSync(join(OUT, file), 'utf-8')))
    .map((file) => `/${file}`.replace(/(?:index)?\.html$/, ''))
    .filter((page) => !filters.length || filters.some((f) => page.includes(f)))
    .sort()
  if (!pages.length) throw new Error('no page with a demo matched')

  const profile = mkdtempSync(join(tmpdir(), 'demos-'))
  const site = spawn(process.execPath, [join(ROOT, 'site/scripts/preview.mjs')], { env: { ...process.env, PORT } })
  let chrome
  let pressed = 0
  let failed = 0

  try {
    await started(site, 'stdout', /The site is at/)
    const path = chromePath()
    if (!path) throw new Error('Google Chrome is not installed. $CHROME can name another Chromium')
    chrome = spawn(path, [
      '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
      // The frames stay empty: their addresses are what is being read.
      '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost',
      'about:blank'
    ])
    const [, address] = await started(chrome, 'stderr', /DevTools listening on (\S+)/)
    const { call, errors } = await connect(address)

    for (const bios of [2, 1]) {
      // A context of its own, because the reader's choice is in the browser's storage.
      const { browserContextId } = await call('Target.createBrowserContext')
      await sideBySide(TABS, pages, async (page) => {
        const { targetId } = await call('Target.createTarget', { url: 'about:blank', browserContextId })
        const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true })
        errors.set(sessionId, [])
        await call('Runtime.enable', {}, sessionId)
        await call('Page.enable', {}, sessionId)
        const machine = machines.find((id) => page.split('/')[1] === id) ?? json('site/data/machines.json').home
        const choice = JSON.stringify(JSON.stringify({ machine, bios }))
        await call('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.ac6502docs=${choice}}catch{}` }, sessionId)
        await call('Page.navigate', { url: SITE + page }, sessionId)
        // The page is a new document once its address is this one.
        const expression = `new Promise((done) => { const go = () => done((${pressAll})()); document.readyState === 'complete' ? go() : addEventListener('load', go) })`
        let result
        for (let n = 0; n < 50 && !result?.frames?.length; n++) {
          const reply = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId).catch(() => null)
          result = reply?.result?.value
          if (!result?.frames?.length) await new Promise((r) => setTimeout(r, 100))
        }

        const wrong = [...errors.get(sessionId)]
        if (!result?.frames?.length) wrong.push('the page never showed its demos')
        else if (result.bios !== bios) wrong.push(`the page shows BIOS ${result.bios}.x to a reader who chose ${bios}.x`)
        for (const { src, label } of result?.frames ?? []) {
          pressed++
          wrong.push(...problems(src, page, bios).map((problem) => `${label}: ${problem}`))
        }
        if (wrong.length) {
          failed++
          console.log(`FAIL ${page} (${bios}.x)`)
          for (const problem of wrong) console.log(`       ${problem}`)
        }
        await call('Target.closeTarget', { targetId })
      })
    }
  } finally {
    site.kill()
    if (chrome && chrome.exitCode === null) {
      const gone = new Promise((done) => chrome.once('exit', done))
      chrome.kill()
      await gone
    }
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 })
  }

  console.log(`${pressed} buttons pressed on ${pages.length} pages, on each BIOS${failed ? '' : ': all good'}`)
  if (failed) process.exitCode = 1
}

main().catch((error) => {
  console.error(`demos: ${error.message}`)
  process.exit(1)
})
