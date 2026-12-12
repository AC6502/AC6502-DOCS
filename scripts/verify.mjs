#!/usr/bin/env node
// Everything to check before a push. A push to main publishes the site, and nothing checks it after this.
//
//   npm run verify
//
// Each check is an npm script of its own, so one that fails can be run again by itself. The quick ones go first, and
// the rest still run after a failure, so one run finds everything.

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(import.meta.url), '../..')
const SPEC = resolve(ROOT, '../AC6502-PICOVDP/SPEC.md')

const CHECKS = [
  { script: 'preflight', stop: 'the tools the other checks use' },
  { script: 'check:voice' },
  { script: 'facts:picovdp', args: ['--check'], skip: !existsSync(SPEC) && 'AC6502-PICOVDP is not beside this repository' },
  { script: 'cards:check' },
  { script: 'cards:verify' },
  { script: 'diagrams:verify' },
  { script: 'embeds:verify' },
  { script: 'photos:check' },
  { script: 'icons:check' },
  { script: 'samples' },
  { script: 'screens:verify' },
  { script: 'build' },
  // These two read what was just built. The links that no one could check are always worth seeing.
  { script: 'links', needs: 'build', show: true },
  { script: 'demos', needs: 'build' }
]

function npm(script, args = []) {
  return new Promise((done) => {
    const child = spawn('npm', ['run', '--silent', script, '--', ...args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] })
    let output = ''
    for (const stream of [child.stdout, child.stderr]) stream.on('data', (data) => (output += data))
    child.on('error', (error) => done({ ok: false, output: error.message }))
    child.on('close', (code) => done({ ok: code === 0, output: output.trim() }))
  })
}

if (process.argv.length > 2) {
  console.error('verify: it always runs everything. For some of the samples: npm run samples -- <name>')
  process.exit(1)
}

const failed = []
const began = Date.now()
const seconds = (since) => `${((Date.now() - since) / 1000).toFixed(1)} s`

for (const { script, args, skip, needs, show, stop } of CHECKS) {
  if (skip || failed.includes(needs)) {
    console.log(`skip ${script}: ${skip || `${needs} failed`}`)
    continue
  }
  const start = Date.now()
  const { ok, output } = await npm(script, args)
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${script}  ${seconds(start)}`)
  if (!ok || show) console.log(output.replace(/^/gm, '       '))
  if (!ok) {
    failed.push(script)
    if (stop) break
  }
}

console.log(`\n${failed.length ? `Not ready to push: ${failed.join(', ')} failed` : 'Ready to push'}  (${seconds(began)})`)
if (failed.length) process.exit(1)
