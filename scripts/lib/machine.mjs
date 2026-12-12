// One headless emulator, driven over its debug port. The sample harness and the screenshots both run on this.
//
// It calls the JSON-RPC service `6502 dbg` is itself a client of (AC6502-EMULATOR/docs/DEBUG-PROTOCOL.md), because a
// `6502 dbg` process for every line typed took longer than the machine did, and held up every other machine meanwhile.

import { execFile, spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { BIOS1, MACHINE_FLAGS, assertBooted, assertMachine, emulatorCommand } from '../preflight.mjs'

const ROOT = resolve(fileURLToPath(import.meta.url), '../../..')
const SAMPLES = join(ROOT, 'samples')
export const BUILD = join(SAMPLES, 'build')

// Pinned, so every run lands in the same machine.
const RTC = '2026-01-01T00:00:00'
const PROMPT = /^OK\s*$/m

export const isVideo = (mode) => mode.startsWith('video')

/** "20s", "500ms", "5m": the emulator's own spelling, in milliseconds. */
export function durationMs(text) {
  const m = /^(\d+)(ms|s|m)$/.exec(text.trim())
  if (!m) throw new Error(`cannot read a duration from "${text}"`)
  return Number(m[1]) * { ms: 1, s: 1000, m: 60_000 }[m[2]]
}

/** `\r`, `\n`, `\t` and `\\`, as `6502 dbg send` reads them. */
const unescape = (text) => text.replace(/\\([rnt\\])/g, (_, c) => ({ r: '\r', n: '\n', t: '\t' })[c] ?? '\\')

/** Run a command to its end without holding up the other machines. Never rejects: look at `status`. */
export function run(command, args, options = {}) {
  return new Promise((done) =>
    execFile(command, args, { encoding: 'utf-8', maxBuffer: 1 << 26, ...options }, (error, stdout, stderr) =>
      done({ status: error ? (error.code ?? error.signal) : 0, error, stdout, stderr })
    )
  )
}

/** Start `count` at a time, over every item. */
export async function sideBySide(count, items, work) {
  const queue = items.entries()
  await Promise.all(
    Array.from({ length: count }, async () => {
      for (const [n, item] of queue) await work(item, n)
    })
  )
}

const built = new Map()

/**
 * Assemble a file under samples/ for a machine, or, with a Flash Cart's size, for a cartridge. Once: the cases for the
 * two BIOS lines share it.
 *
 * A cartridge's size is in its name because the emulator picks the mapper from the byte count, and warns when the name
 * disagrees.
 */
export function assemble(source, cart) {
  const key = `${source} ${cart ?? ''}`
  if (!built.has(key)) built.set(key, link(source, cart))
  return built.get(key)
}

async function link(source, cart) {
  mkdirSync(BUILD, { recursive: true })
  const name = source.slice(SAMPLES.length + 1).replace(/\.asm$/, '').replace(/[/\\]/g, '-')
  const out = join(BUILD, cart ? `${name}-${cart}.crt` : `${name}.prg`)
  const lib = join(SAMPLES, 'lib')
  const result = await run('cl65', [
    '-t', 'none',
    '-C', join(lib, cart ? `6502-${cart}.cfg` : '6502.cfg'),
    // 6502-VDP.inc, AC6502-ASM's include, is in samples/lib too.
    '--asm-include-dir', lib,
    '-o', out,
    source
  ])
  if (result.status !== 0) throw new Error(`cl65 failed:\n${(result.stderr || result.stdout || result.error.message).trim()}`)
  return out
}

export class Machine {
  /** `flags` is anything the emulator needs besides the card, the clock and the console. */
  constructor(consoleMode, port, bios, flags = []) {
    Object.assign(this, { consoleMode, port, bios, flags, video: isVideo(consoleMode) })
  }

  async start() {
    const { command, prefix } = emulatorCommand()
    const args = [
      ...prefix,
      'run', '--headless', '--quiet',
      '--debug', '--debug-port', String(this.port),
      '--rtc', RTC,
      ...(this.bios === 1 ? BIOS1.flags : MACHINE_FLAGS),
      ...(this.video ? ['--console', 'video'] : []),
      ...this.flags,
      // A ceiling, so a machine that is left behind doesn't run for ever.
      '--timeout', '1800s',
      // Held at the first instruction. A machine that started by itself would print its header before anything was watching.
      '--pause'
    ]
    this.process = spawn(command, args, { stdio: 'ignore' })
    this.process.on('error', (error) => (this.failure = error.message))
    this.process.on('exit', (code) => (this.failure ??= `it exited with ${code}`))

    const deadline = Date.now() + 60_000
    for (;;) {
      const info = await this.call('session.info').catch(() => null)
      if (this.failure) throw new Error(`the emulator did not start on port ${this.port}: ${this.failure}`)
      if (info) {
        assertMachine(info, this.consoleMode, this.bios === 1 ? BIOS1.card : undefined)
        return this
      }
      if (Date.now() > deadline) throw new Error(`the emulator's debug server did not come up on port ${this.port}`)
      await new Promise((r) => setTimeout(r, 100))
    }
  }

  /** Resolves once it is gone, and its port is free. */
  stop() {
    if (!this.process || this.process.exitCode !== null || this.process.signalCode) return
    const gone = new Promise((done) => this.process.once('exit', done))
    this.process.kill()
    return gone
  }

  async call(method, params) {
    const reply = await fetch(`http://127.0.0.1:${this.port}/rpc`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: AbortSignal.timeout(180_000)
    })
    const { result, error } = await reply.json()
    if (error) throw new Error(`${method}: ${error.message}`)
    return result
  }

  /** Run for exactly this many emulated cycles and stop, so what is on the screen never depends on the host. */
  advance(cycles) {
    return this.call('exec.runCycles', { cycles })
  }

  /** Type something. Nothing runs until the machine is advanced, or waited on. */
  type(text) {
    return this.call('serial.write', { data: unescape(text) })
  }

  /** Run until the console prints this, reading on from `since`, or from the last thing typed. */
  async wait(pattern, timeout, since) {
    const { matched, output = '' } = await this.call('wait.for', {
      serial: pattern,
      run: 'turbo',
      timeoutMs: durationMs(timeout),
      ...(since !== undefined && { since })
    })
    return { matched, output: output.replace(/\r/g, '') }
  }

  async screen() {
    return (await this.call('screen.text')).lines.join('\n')
  }

  async png() {
    return Buffer.from((await this.call('screen.png')).data, 'base64')
  }

  load(prg) {
    return this.call('media.loadProgram', { data: readFileSync(prg).toString('base64') })
  }

  /**
   * Run to BASIC's prompt, and refuse a machine that isn't running the BIOS the site is written against.
   *
   * A serial console has the prompt in its output, so this waits for it. A video console has it on the screen only, so
   * the screen is read every 100,000 cycles.
   */
  async boot() {
    const until = async (pattern) => {
      if (!this.video) {
        const { matched, output } = await this.wait(pattern.source, '60s', 0)
        if (matched) return output
      } else {
        for (let i = 0; i < 100; i++) {
          await this.advance(100_000)
          const screen = await this.screen()
          if (pattern.test(screen)) return screen
        }
      }
      throw new Error(`a BIOS ${this.bios}.x machine with a ${this.consoleMode} console never printed ${pattern}`)
    }

    if (this.bios === 1) {
      // BIOS 1.x waits at its splash, which is where it names itself. ENTER is for BASIC.
      assertBooted(this.consoleMode, await until(/ESC=MONITOR/), BIOS1.header)
      const { cursor } = await this.type('\\r')
      if (this.video) {
        await this.advance(1_000_000)
        if (!PROMPT.test(await this.screen())) throw new Error('the BIOS 1.x machine never reached the OK prompt')
      } else if (!(await this.wait('OK', '60s', cursor)).matched) throw new Error('the BIOS 1.x machine never reached the OK prompt')
    } else assertBooted(this.consoleMode, await until(this.video ? PROMPT : /OK/))
  }
}
