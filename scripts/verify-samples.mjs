#!/usr/bin/env node
//
// The sample harness.
//
// Every listing in the docs is a real file under `samples/`, included into the
// Markdown by path, and executed here on the actual emulator with its output
// asserted. The prose cannot drift from the tested file, because it *is* the
// tested file.
//
//   npm run samples                    # every case
//   npm run samples -- basic/hello     # cases whose path contains this
//   npm run samples -- --verbose       # print console output for passing cases too
//   npm run samples -- --bios 1        # only on BIOS 1.x; without it, each case runs on both lines
//   npm run samples -- --jobs 4        # how many emulators at a time
//   npm run samples -- --times         # say how long each case took
//
// A case runs on BIOS 2.x and on BIOS 1.x, unless its .expect says `bios 2` or `bios 1`. A picture is compared on 2.x
// only, because the two video cards draw their colors differently. samples/bios-1/ holds the programs only 1.x runs.
//
// The method is the one in AC6502-EMULATOR/docs/DRIVING.md: boot once, snapshot at
// the prompt, restore per case, wait rather than sleep, and bound everything.
// Several machines run side by side (scripts/lib/machine.mjs drives each one).

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { BUILD, Machine, assemble, durationMs, isVideo, run, sideBySide } from './lib/machine.mjs'
import { BIOS1, MACHINE_FLAGS, emulatorCommand } from './preflight.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SAMPLES = join(ROOT, 'samples')
// The keyword reference's worked examples. Hand-authored rather than extracted,
// because "what is this keyword for" is a writing job — but every one of them is
// typed into the machine here, and the output the reference prints is the output
// the machine gave.
const EXAMPLES = join(ROOT, 'data', 'basic-examples.json')
const KEYWORDS_1 = new Set(
  JSON.parse(readFileSync(join(ROOT, 'data/bios-1/basic-keywords.json'), 'utf-8')).keywords.map((kw) => kw.name)
)
// A prepared CompactFlash image for `console storage` cases, built fresh by
// `buildStorageFixture()` before any machine boots — not checked into git,
// same treatment as the assembled .prg files beside it.
const STORAGE_FIXTURE = join(BUILD, 'storage-fixture.img')

// Off the emulator's default so a harness run cannot collide with the app the
// author has open.
const BASE_PORT = Number(process.env.VERIFY_PORT ?? 6512)

const DEFAULT_TIMEOUT = '20s'
// How far a video case advances the machine after each send, in emulated
// cycles — about two seconds at 1 MHz. Cycles rather than wall time, so the
// result does not depend on how fast the host is.
const DEFAULT_SETTLE_CYCLES = 2_000_000
// The same for a program line, which is only stored. Nothing is lost if one
// takes longer: the machine holds the next line back until it is ready for it.
const LINE_CYCLES = 250_000

/**
 * The machines a case can ask for. `video storage` is a video console with the
 * prepared card attached as well, for the one kind of case that needs both:
 * a file read off the card and into the video card's memory (`VLOAD`), where
 * the result is on the screen and a serial console has no card to put it on.
 */
const CONSOLES = ['serial', 'video', 'storage', 'video storage']
const hasStorage = (mode) => mode.endsWith('storage')

/**
 * The Flash Cart sizes a `cart` case can name.
 *
 * A cartridge case is not like any other case here, and the difference is not
 * a convenience: a cartridge REPLACES $C000-$FFFF, so there is no BASIC prompt
 * to restore to and the shared snapshot is meaningless. Each one therefore
 * gets its own emulator process, started with --cart, run until it prints the
 * last line expected of it, and asserted on what it printed. That also means no `screen`, `picture` or
 * `send`: those all go through the debugger on a machine this harness kept a
 * handle on, and this one is a one-shot.
 *
 * samples/lib holds only the 512K config, which is the one the chapter works
 * in; the others differ from it by their bank count alone.
 */
const CART_SIZES = ['512K']

// ---------------------------------------------------------------------------
// Case discovery and .expect parsing
// ---------------------------------------------------------------------------

const RUNNABLE = new Set(['.bas', '.asm', '.prg'])

function discover(dir = SAMPLES) {
  const cases = []

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      // `build` and `lib` are working files. `embed` is the starter page the
      // emulator chapter hands a reader: its `game.prg` is a deliverable rather
      // than a case, written by `build-embeds.mjs` from a listing this harness
      // already runs, and re-running it here would assert the same program
      // twice under a name nobody has heard of.
      if (entry.name === 'build' || entry.name === 'lib' || entry.name === 'embed') continue
      cases.push(...discover(path))
      continue
    }

    const ext = extname(entry.name)
    if (!RUNNABLE.has(ext)) continue

    const expect = path.slice(0, -ext.length) + '.expect'
    if (!existsSync(expect)) {
      throw new Error(
        `${relative(ROOT, path)} has no sibling .expect — a listing that cannot be verified does not go in`
      )
    }

    cases.push({
      name: relative(SAMPLES, path).slice(0, -ext.length),
      path,
      kind: ext.slice(1),
      spec: parseExpect(expect)
    })
  }

  return cases.sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * Turn every entry in the keyword-examples manifest into a case.
 *
 * The manifest is what the reference page renders: an entry's `example` lines
 * are the listing a reader sees and `output` is the result printed under it.
 * Both are asserted here, line for line, so the reference cannot claim output
 * the machine does not produce.
 *
 * A block whose first line starts with a digit is a stored program — typed in,
 * then `RUN`. Anything else is typed at the prompt and runs as it is entered.
 */
function discoverExamples() {
  if (!existsSync(EXAMPLES)) return []

  const manifest = JSON.parse(readFileSync(EXAMPLES, 'utf-8'))
  const cases = []

  for (const [keyword, entry] of Object.entries(manifest.keywords ?? {})) {
    const lines = entry.example ?? []
    if (!lines.length) continue

    const where = `data/basic-examples.json (${keyword})`
    const spec = {
      console: entry.console ?? 'serial',
      timeout: entry.timeout ?? DEFAULT_TIMEOUT,
      wait: entry.wait ?? 'OK',
      cycles: entry.cycles ?? DEFAULT_SETTLE_CYCLES,
      sends: entry.sends ?? [],
      // Every printed line the reference shows is asserted verbatim.
      expect: (entry.output ?? []).map((line) => ({
        pattern: `^${escapeRegExp(line)}\\s*$`,
        where
      })),
      absent: (entry.absent ?? []).map((pattern) => ({ pattern, where })),
      screen: (entry.screen ?? []).map((pattern) => ({ pattern, where })),
      // For a keyword whose effect is a picture rather than text: the border's
      // color, a sprite, a scrolled layer. The reference prints `result` prose
      // under these, and the digest is what holds the prose to the machine.
      picture: entry.picture ? { hash: entry.picture, where } : null,
      expectFailure: false,
      bios: entry.bios ? [entry.bios] : KEYWORDS_1.has(keyword) ? [2, 1] : [2],
      file: where
    }

    for (const pattern of entry.expect ?? []) spec.expect.push({ pattern, where })
    if ((spec.screen.length || spec.picture) && !isVideo(spec.console)) spec.console = 'video'
    if (!CONSOLES.includes(spec.console)) throw new Error(`${where}: console must be ${CONSOLES.join(', ')}`)
    if (spec.picture && !/^[0-9a-f]{8}$/.test(spec.picture.hash)) {
      throw new Error(`${where}: picture must be the eight hex digits \`dbg screen hash\` prints`)
    }

    if (!spec.expect.length && !spec.absent.length && !spec.screen.length && !spec.picture) {
      throw new Error(`${where}: asserts nothing — give it an "output" or an "expect"`)
    }

    cases.push({
      name: `reference/${keyword}`,
      kind: 'example',
      lines,
      // A stored program has to be RUN; a line typed at the prompt already ran.
      // `run: false` covers the entries that type a program in only to do
      // something else with it — LIST it, NEW it, load it back off a card.
      runs: entry.run ?? /^\s*\d/.test(lines[0]),
      spec
    })
  }

  return cases.sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * Parse a `.expect` file.
 *
 * One directive per line; `#` starts a comment. Everything is optional except
 * that a case must assert *something*.
 *
 *   console video        run on a machine with a video card fitted
 *   console storage      run on a machine with a prepared CompactFlash image attached
 *   console video storage  both: a video console with that image attached
 *   timeout 30s          per-assertion budget (default 20s)
 *   wait <pattern>       what RUN waits for before asserting (default OK). On a
 *                        video case it is waited for in the serial stream, which
 *                        carries the console only while the serial mirror is on
 *                        (POKE 774,2), and `expect`/`absent` then read that stream
 *   cycles <n>           emulated cycles to advance after each send (video only)
 *   send <text>          extra input after RUN, before asserting (repeatable)
 *   expect <pattern>     console output must match this regex
 *   absent <pattern>     console output must not match this regex
 *   screen <pattern>     `dbg screen text` must match — implies console video
 *   picture <hash>       `dbg screen hash` must be exactly this — implies console
 *                        video. For a program that draws rather than prints:
 *                        the text reading of a tile screen says nothing, and
 *                        the digest changes if one pixel of it does. Only for
 *                        a picture that has stopped changing: the machine runs
 *                        free between sends, so a moving one is caught at a
 *                        different frame every run
 *   pass                 shorthand for: expect ^PASS$ / absent ^FAIL$
 *   expect-failure       this case is meant to fail; the harness inverts it
 */
function parseExpect(path) {
  const spec = {
    console: 'serial',
    timeout: DEFAULT_TIMEOUT,
    wait: 'OK',
    cycles: DEFAULT_SETTLE_CYCLES,
    sends: [],
    expect: [],
    absent: [],
    screen: [],
    picture: null,
    cart: null,
    expectFailure: false,
    bios: [2, 1],
    file: relative(ROOT, path)
  }

  for (const [n, raw] of readFileSync(path, 'utf-8').split('\n').entries()) {
    const line = raw.replace(/(^|\s)#.*$/, '').trim()
    if (!line) continue

    const [, key, value = ''] = line.match(/^(\S+)\s*(.*)$/)
    const where = `${spec.file}:${n + 1}`

    switch (key) {
      case 'console':
        if (!CONSOLES.includes(value)) {
          throw new Error(`${where}: console must be ${CONSOLES.join(', ')}`)
        }
        spec.console = value
        break
      case 'timeout':
        spec.timeout = value
        break
      case 'wait':
        spec.wait = value
        spec.waitSerial = true
        break
      case 'cycles':
        spec.cycles = Number(value)
        if (!Number.isFinite(spec.cycles) || spec.cycles <= 0) {
          throw new Error(`${where}: cycles must be a positive number`)
        }
        break
      case 'send':
        spec.sends.push(value)
        break
      case 'expect':
        spec.expect.push({ pattern: value, where })
        break
      case 'absent':
        spec.absent.push({ pattern: value, where })
        break
      case 'screen':
        spec.screen.push({ pattern: value, where })
        if (!isVideo(spec.console)) spec.console = 'video'
        break
      case 'picture':
        if (!/^[0-9a-f]{8}$/.test(value)) {
          throw new Error(`${where}: picture must be the eight hex digits \`dbg screen hash\` prints`)
        }
        spec.picture = { hash: value, where }
        if (!isVideo(spec.console)) spec.console = 'video'
        break
      case 'pass':
        spec.expect.push({ pattern: '^PASS$', where })
        spec.absent.push({ pattern: '^FAIL$', where })
        break
      case 'cart':
        if (!CART_SIZES.includes(value)) {
          throw new Error(`${where}: cart must be ${CART_SIZES.join(', ')}`)
        }
        spec.cart = value
        break
      case 'bios':
        if (value !== '1' && value !== '2') throw new Error(`${where}: bios must be 1 or 2`)
        spec.bios = [Number(value)]
        break
      case 'expect-failure':
        spec.expectFailure = true
        break
      default:
        throw new Error(`${where}: unknown directive "${key}"`)
    }
  }

  if (!spec.expect.length && !spec.absent.length && !spec.screen.length && !spec.picture) {
    throw new Error(`${spec.file}: asserts nothing`)
  }

  if (spec.cart) {
    const unavailable = [
      spec.screen.length && 'screen',
      spec.picture && 'picture',
      spec.sends.length && 'send'
    ].filter(Boolean)
    if (unavailable.length) {
      throw new Error(
        `${spec.file}: a cart case cannot use ${unavailable.join(' or ')} — it runs in its own ` +
          'one-shot emulator with no debugger attached, so console output is all it can assert on'
      )
    }
  }

  return spec
}

// ---------------------------------------------------------------------------
// Running a case
// ---------------------------------------------------------------------------

/** What the output, or the screen, has that it shouldn't, and hasn't that it should. */
function check(spec, output) {
  return [
    ...spec.expect.filter(({ pattern }) => !new RegExp(pattern, 'm').test(output)).map(({ pattern, where }) => `${where}: expected /${pattern}/`),
    ...spec.absent.filter(({ pattern }) => new RegExp(pattern, 'm').test(output)).map(({ pattern, where }) => `${where}: unexpected /${pattern}/`)
  ]
}

const outcome = (output, failures) => ({ ok: !failures.length, output: [output].flat().join('\n'), reason: failures.join('\n       ') })

/**
 * `OK` in a `wait` is BASIC's prompt: the word on a line of its own. Without the
 * line, the echo of a POKE is a prompt, and so is half of WOODSMOKE.
 */
const atPrompt = (pattern) => pattern.replace(/\bOK\b/g, '(?:^|\\n)OK\\r?\\n')

/**
 * Run a cartridge case in its own emulator and assert on what it printed.
 *
 * It stops at the last line the case expects. `--exit-on` reads the output as
 * one string, CRLF and all, so that line's `^` and `$` are spelled out.
 *
 * --no-cart-save because a cart that programs itself would otherwise leave a
 * .sav beside the image, and the next run would start from the save rather
 * than from the erased chip — so the case would pass once and then assert
 * something different for the rest of the day.
 */
async function runCartCase({ spec, path, bios }) {
  const { command, prefix } = emulatorCommand()
  const last = spec.expect.at(-1)?.pattern.replace(/^\^/, '(?:^|\\n)').replace(/(?<!\\)\$$/, '\\r?\\n')

  const result = await run(
    command,
    [
      ...prefix,
      'run',
      '--headless',
      ...(bios === 1 ? BIOS1.flags : MACHINE_FLAGS),
      '--cart', await assemble(path, spec.cart),
      '--no-cart-save',
      '--timeout', spec.timeout,
      ...(last ? ['--exit-on', last] : [])
    ],
    { timeout: durationMs(spec.timeout) + 10_000 }
  )

  const output = result.stdout.replace(/\r/g, '')
  if (!output) return outcome('', [`the cartridge printed nothing (${result.status}): ${result.stderr.trim()}`])
  return outcome(output, check(spec, output))
}

async function runCase(machine, { spec, kind, lines, path, runs }) {
  await machine.call('exec.pause')
  await machine.call('state.load', { state: machine.ready })

  const output = []

  /**
   * Send a line and get back to a quiescent machine.
   *
   * Over serial that means waiting for a pattern in the console stream. On a
   * video machine there is no stream to wait on, so the machine is advanced by
   * a fixed emulated-cycle budget instead, and stands still between one line
   * and the next.
   *
   * A video case that names a `wait` is watching the serial line: with the
   * serial mirror on, what the screen prints goes down the cable as well, and
   * that copy is a console stream like a serial machine's. Program lines are
   * still typed blind, since the mirror is off until the program turns it on.
   */
  const send = async (text) => {
    await machine.type(text)
    let matched = true
    if (!machine.video || spec.waitSerial) {
      const waited = await machine.wait(atPrompt(spec.wait), spec.timeout)
      output.push(waited.output)
      matched = waited.matched
    }
    if (machine.video) await machine.advance(spec.cycles)
    return matched
  }

  if (kind === 'bas' || kind === 'example') {
    for (const raw of lines ?? readFileSync(path, 'utf-8').split('\n')) {
      const line = raw.trim()
      if (!line) continue
      // A line typed at the prompt runs there and then, and the prompt comes back.
      if (!/^\d/.test(line)) await send(`${line}\\r`)
      else {
        // A stored program line prints nothing back, so it waits for its own echo.
        await machine.type(`${line}\\r`)
        if (machine.video) await machine.advance(LINE_CYCLES)
        else {
          const echo = await machine.wait(escapeRegExp(line) + '\\r?\\n', spec.timeout)
          output.push(echo.output.trimEnd())
          if (!echo.matched) return outcome(output, [`the machine never echoed "${line}"`])
        }
      }
    }
  } else {
    await machine.load(kind === 'asm' ? await assemble(path) : path)
  }

  // An example typed at the prompt has already run by the time it is entered.
  if (runs !== false && !(await send('RUN\\r'))) {
    return outcome(output, [`RUN never matched /${spec.wait}/ within ${spec.timeout}`])
  }
  for (const text of spec.sends) {
    if (!(await send(text))) return outcome(output, [`send "${text}" never matched /${spec.wait}/`])
  }

  const failures = check(spec, output.join('\n'))

  if (spec.screen.length) {
    const screen = await machine.screen()
    output.push(`--- screen ---\n${screen}`)
    for (const { pattern, where } of spec.screen) {
      if (!new RegExp(pattern, 'm').test(screen)) failures.push(`${where}: screen expected /${pattern}/`)
    }
  }

  if (spec.picture && machine.bios === 2) {
    const { hash } = await machine.call('screen.hash')
    output.push(`--- picture ---\n${hash}`)
    if (hash !== spec.picture.hash) {
      failures.push(`${spec.picture.where}: picture is ${hash}, expected ${spec.picture.hash}`)
    }
  }

  return outcome(output, failures)
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Build the CompactFlash image `console storage` cases boot with — one file,
 * HELLO.TXT, so a DIR/LOAD case has something to find. Cases that DEL, BSAVE,
 * or FORMAT never affect each other: every case restores from the snapshot
 * taken right after boot, and a storage restore reverts the CF card's
 * contents along with everything else (confirmed directly: FORMAT-then-restore
 * brings HELLO.TXT back).
 */
function buildStorageFixture() {
  mkdirSync(BUILD, { recursive: true })
  rmSync(STORAGE_FIXTURE, { force: true })

  const seed = join(BUILD, 'hello.txt')
  writeFileSync(seed, 'HELLO\n')

  const create = spawnSync('cffs', ['create', STORAGE_FIXTURE, '--disks', '1'], { encoding: 'utf-8' })
  if (create.status !== 0) {
    throw new Error(`cffs create failed:\n${(create.stderr || create.stdout || '').trim()}`)
  }

  const add = spawnSync('cffs', ['add', STORAGE_FIXTURE, seed, '--name', 'HELLO.TXT'], {
    encoding: 'utf-8'
  })
  if (add.status !== 0) {
    throw new Error(`cffs add failed:\n${(add.stderr || add.stdout || '').trim()}`)
  }
}

// ---------------------------------------------------------------------------
// Driver
// ---------------------------------------------------------------------------

/** Roughly how much there is to run, in emulated cycles. It only decides what starts first. */
function work({ spec, lines, path, kind }) {
  if (!isVideo(spec.console)) return 200_000
  const typed = kind === 'asm' || kind === 'prg' ? 0 : (lines ?? readFileSync(path, 'utf-8').split('\n')).length
  return typed * LINE_CYCLES + (1 + spec.sends.length) * spec.cycles
}

async function main() {
  const args = process.argv.slice(2)
  const value = (flag) => (args.includes(flag) ? Number(args[args.indexOf(flag) + 1]) : null)
  const verbose = args.includes('--verbose')
  const times = args.includes('--times')
  const only = value('--bios')
  const jobs = value('--jobs') ?? Math.max(2, availableParallelism() - 2)
  const filters = args.filter((a, n) => !a.startsWith('--') && !['--bios', '--jobs'].includes(args[n - 1]))

  let cases = [...discover(), ...discoverExamples()]
  if (filters.length) {
    cases = cases.filter((c) => filters.some((f) => c.name.includes(f)))
  }

  // Each case once for each line it runs on.
  cases = cases.flatMap((c) => c.spec.bios.filter((v) => !only || v === only).map((bios) => ({ ...c, bios })))

  if (!cases.length) {
    console.error('samples: no cases matched')
    process.exit(1)
  }

  const needsAssembler = cases.some((c) => c.kind === 'asm')
  if (needsAssembler && spawnSync('cl65', ['--version']).error) {
    console.error('samples: cl65 is not installed — run `npm run preflight`')
    process.exit(1)
  }

  const needsStorage = cases.some((c) => hasStorage(c.spec.console) && !c.spec.cart)
  if (needsStorage && spawnSync('cffs', ['--version']).error) {
    console.error('samples: cffs is not installed — run `npm run preflight`')
    process.exit(1)
  }

  rmSync(BUILD, { recursive: true, force: true })
  mkdirSync(BUILD, { recursive: true })
  if (needsStorage) buildStorageFixture()

  // One pile of cases for each kind of machine, the longest case on top. A cart case brings its own emulator.
  const piles = new Map()
  for (const [n, c] of cases.entries()) {
    const kind = c.spec.cart ? 'cart' : `${c.bios} ${c.spec.console}`
    if (!piles.has(kind)) piles.set(kind, { kind, bios: c.bios, console: c.spec.console, machines: 0, cases: [] })
    piles.get(kind).cases.push({ ...c, n, work: work(c) })
  }
  for (const pile of piles.values()) pile.cases.sort((a, b) => b.work - a.work)

  const started = []
  const results = []
  let printed = 0
  let failed = 0

  // In the order of the cases, whichever finishes first.
  const report = () => {
    for (; results[printed]; printed++) {
      const { name, bios, spec } = cases[printed]
      const result = results[printed]

      // A case marked `expect-failure` exists to prove the harness can fail.
      const passed = spec.expectFailure ? !result.ok : result.ok
      const note = (spec.expectFailure ? '  (expected to fail)' : '') + (times ? `  ${(result.ms / 1000).toFixed(1)} s` : '')
      console.log(`${passed ? 'ok  ' : 'FAIL'} ${name} (${bios}.x)${note}`)

      if (!passed) {
        failed++
        console.log(
          `       ${spec.expectFailure ? 'this case is meant to fail, but it passed — the harness is not asserting' : result.reason}`
        )
      }
      if (!passed || verbose) console.log(indent(result.output))
    }
  }

  try {
    // Each job takes the pile with the most left for each machine already on it, starts a machine for it, works it to
    // the bottom, and looks for another.
    await sideBySide(jobs, Array(jobs).fill(), async (_, job) => {
      for (;;) {
        const left = (pile) => pile.cases.reduce((sum, c) => sum + c.work, 0) / (pile.machines + 1)
        const pile = [...piles.values()].filter((p) => p.cases.length).sort((a, b) => left(b) - left(a))[0]
        if (!pile) return
        pile.machines++

        let machine
        if (pile.kind !== 'cart') {
          machine = new Machine(pile.console, BASE_PORT + job, pile.bios, hasStorage(pile.console) ? ['--cf', STORAGE_FIXTURE] : [])
          started.push(machine)
          await machine.start()
          // Boot to the BASIC prompt once, then snapshot: a restore is about a
          // millisecond against the 330,000 cycles it takes to boot, and it is
          // exact, so one case cannot leak into the next.
          await machine.boot()
          machine.ready = (await machine.call('state.save')).state
        }

        for (let next; (next = pile.cases.shift()); ) {
          const began = Date.now()
          const result = await (machine ? runCase(machine, next) : runCartCase(next)).catch((error) =>
            outcome('', [error.message])
          )
          results[next.n] = { ...result, ms: Date.now() - began }
          report()
        }

        pile.machines--
        await machine?.stop()
      }
    })
  } finally {
    for (const machine of started) machine.stop()
  }

  console.log(`\n${cases.length - failed}/${cases.length} cases ok`)
  if (failed) process.exit(1)
}

function indent(text) {
  return (text || '(no output)')
    .split('\n')
    .map((line) => `       | ${line}`)
    .join('\n')
}

main().catch((error) => {
  console.error(`samples: ${error.message}`)
  process.exit(1)
})
