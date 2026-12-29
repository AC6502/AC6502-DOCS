#!/usr/bin/env node
/**
 * capture-screens.mjs — photograph the machine's screen, reproducibly.
 *
 *   npm run screens                 # every shot
 *   npm run screens -- treasure     # shots whose name contains this
 *   npm run screens -- --keep       # leave the 320×240 originals in place
 *   npm run screens:verify          # re-take and compare; writes nothing
 *
 * A screenshot in this guide is never a photograph
 * of somebody's monitor. Each one is a real machine, booted from the same ROM
 * the samples run against, driven through the same keystrokes a reader would
 * type, and read straight out of the video card with `dbg screen png`. When the
 * ROM moves, they are re-taken by running this again.
 *
 * Every shot that shows a program shows a program the harness already runs —
 * the manifest points at the file under `samples/`, so a picture cannot drift
 * from the listing printed beside it.
 *
 * The method is the one in AC6502-EMULATOR/docs/DRIVING.md, with one difference
 * from the sample harness: a shot gets its own machine rather than a restore
 * from a shared snapshot. A shot can want the screen *mid-run*, which is cleaner
 * to hit from a cold, paused start than from a snapshot taken at the prompt.
 *
 * The video card puts out 320×240. That is scaled up by an exact factor with
 * nearest-neighbor sampling, because a character cell is eight hard pixels and
 * smoothing it into gray porridge is the one thing a screenshot of this machine
 * must not do.
 */

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { Machine, assemble, run, sideBySide } from './lib/machine.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'site/public/images/screens')

const PORT = Number(process.env.SCREENS_PORT ?? 6540)
// Two seconds of emulated time at 1 MHz — long enough for anything typed at
// the prompt to finish and draw.
const SETTLE = 2_000_000
const SCALE = 2

/**
 * Every picture the site takes off a real machine.
 *
 *   bios      1 for a machine with a TMS9918A and BIOS 1.x (default: the site's card and BIOS 2.x)
 *   boot      'prompt' (default) waits for BASIC; 'cold' stops the machine
 *             `cycles` from a cold start, for a screen caught mid-boot
 *   program   a file under samples/ — .bas is typed in, .asm is built and loaded
 *   lines     typed at the prompt instead of, or as well as, a program
 *   run       type RUN afterwards (default: yes, if there is a program)
 *   sends     what to type once it is running
 *   settle    emulated cycles to let pass before the shutter
 */
const SHOTS = [
  {
    name: 'boot-header',
    subject: 'The logo, the header and the prompt, with the cursor on: the first thing a machine shows.',
    where: 'site/content/first-power-on.md',
    settle: 2_300_000 // the cursor is on for 30 pictures and off for 30
  },
  {
    name: 'first-program',
    subject: 'A first session: a sum, a variable, and the four-line program that asks your name.',
    where: 'site/content/first-ten-minutes.md',
    lines: ['PRINT 12 * 12', 'A = 5', 'PRINT A * A'],
    program: 'samples/basic/hello-name.bas',
    sends: ['ADA\\r']
  },
  {
    name: 'screen-text',
    subject: 'CLS, COLOR and LOCATE putting one line in the middle of the screen.',
    where: 'site/content/using/sound-and-video.md',
    program: 'samples/basic/screen-text.bas'
  },
  {
    name: 'colors',
    subject: 'The color loop as it leaves the screen: the last of its fifteen colors, on the black it set.',
    where: 'site/content/basic/sound-and-video.md',
    program: 'samples/basic/color-loop.bas',
    // The loop paints one color at a time over the same two words, so no
    // frame of it ever holds the whole palette. What a shot can show is where
    // it finishes.
    settle: 4_000_000
  },
  {
    name: 'treasure',
    subject: 'The treasure grid, at the dig that finds it.',
    where: 'site/content/basic/projects.md',
    program: 'samples/basic/treasure.bas',
    // Row 1 column 1 is empty; row 3 column 1 is where it is on a machine
    // booted with the clock pinned.
    sends: ['1\\r', '1\\r', '3\\r', '1\\r']
  },
  {
    name: 'wozmon',
    subject: 'Wozmon reached from BASIC with SYS 65280, showing its own first eight bytes.',
    where: 'site/content/basic/machine.md',
    lines: ['SYS 65280', 'FF00.FF07']
  },
  {
    name: 'sailing',
    subject: 'A Graphics-mode sea and sky of two tiles, with a doubled sprite boat on the horizon.',
    where: 'site/content/basic/graphics.md',
    program: 'samples/basic/sailing.bas',
    // Nearly five hundred VPOKEs from BASIC; the picture then holds still
    // until a key.
    settle: 6_000_000
  },
  {
    name: 'rainbow',
    subject: 'Fourteen lines in fourteen pens, with color 13 turned orange by one palette write.',
    where: 'site/content/assembly/video.md',
    program: 'samples/assembly/rainbow.asm',
    sends: ['X']
  },
  {
    name: 'tiles',
    subject: 'Four 4-bit tiles repeated across a Graphics-mode screen, a palette row per cell.',
    where: 'site/content/assembly/graphics.md',
    program: 'samples/assembly/tiles.asm'
  },
  {
    name: 'sprites',
    subject: 'Full mode: a scrolling sea on layer 0, a line of text on layer 1, and four sprites.',
    where: 'site/content/assembly/layers.md',
    program: 'samples/assembly/sprites.asm'
  },
  {
    name: 'framed-sign',
    subject: 'A framed sign drawn character by character, in the box-drawing glyphs PRINT cannot reach.',
    where: 'site/content/assembly/video.md',
    program: 'samples/assembly/screen.asm'
  },
  {
    name: 'boot-splash-1.9',
    subject: 'The splash and the five-second choice, caught before BASIC starts.',
    where: 'site/content/first-power-on.md',
    bios: 1,
    boot: 'cold',
    cycles: 2_650_000
  },
  {
    name: 'monitor',
    subject: "The Monitor's dot prompt, a memory dump and the register display.",
    where: 'site/content/using/monitor.md',
    bios: 1,
    lines: ['BRK'],
    sends: ['M 0800\\r', 'R\\r']
  },
  {
    name: 'wozmon-1',
    subject: "Wozmon's backslash, reached with J, and a dump of its own first bytes.",
    where: 'site/content/using/monitor.md',
    bios: 1,
    lines: ['BRK'],
    // `J`, not `G`: `G` turns interrupts off on the way out, and the keyboard never reaches Wozmon.
    sends: ['J FF00\\r', 'FF00.FF0F\\r']
  },
  // The three modes are caught while each waits for a key. The key puts text mode back.
  {
    name: 'graphics-1',
    subject: 'Graphics I: thirty-two color pairs, one per row of the pattern table.',
    where: 'site/content/assembly/tms9918a-modes.md',
    bios: 1,
    program: 'samples/bios-1/graphics-1.asm',
    settle: 8_000_000
  },
  {
    name: 'graphics-2',
    subject: 'Graphics II, with a color for every eight pixels.',
    where: 'site/content/assembly/tms9918a-modes.md',
    bios: 1,
    program: 'samples/bios-1/graphics-2.asm',
    settle: 8_000_000
  },
  {
    name: 'multicolor',
    subject: 'Multicolor mode: 64×48 fat pixels, fifteen colors.',
    where: 'site/content/assembly/tms9918a-modes.md',
    bios: 1,
    program: 'samples/bios-1/multicolor.asm',
    settle: 8_000_000
  }
]

async function imagemagick(args) {
  const result = await run('magick', args)
  if (result.status === 'ENOENT') throw new Error('ImageMagick is not installed — `brew install imagemagick`')
  return result
}

/**
 * Whether two PNGs hold the same picture, pixel for pixel.
 *
 * The bytes are compared first, and agree whenever the ImageMagick that wrote
 * both is the same build. A different build can encode identical pixels into
 * different bytes, so when the bytes differ the pixels decide: `compare -metric AE` counts the
 * pixels that differ, and exits 0 only when none do.
 */
async function samePicture(a, b) {
  if (readFileSync(a).equals(readFileSync(b))) return true
  const result = await imagemagick(['compare', '-metric', 'AE', a, b, 'null:'])
  if (result.status === 2) throw new Error(`compare failed:\n${(result.stderr || '').trim()}`)
  return result.status === 0
}

/**
 * Scale up without smoothing: a character cell is eight hard pixels.
 *
 * The two `-define`s and the `-strip` are what make a shot reproducible. The
 * machine is deterministic and so is the encoder, but ImageMagick stamps three
 * `date:` text chunks and a `tIME` into every file it writes, so re-taking an
 * unchanged screen produced a 38-byte diff and eleven of them looked like the
 * ROM had moved. Without the timestamps the bytes are identical, which is what
 * lets `--check` below mean anything.
 */
async function scale(file) {
  const result = await imagemagick([
    file,
    '-filter', 'point',
    '-resize', `${SCALE * 100}%`,
    '-strip',
    '-define', 'png:exclude-chunk=date,time',
    file
  ])
  if (result.status !== 0) throw new Error(`magick failed:\n${(result.stderr || '').trim()}`)
}

// ---------------------------------------------------------------------------

async function takeShot(shot, port, dest) {
  const machine = new Machine('video', port, shot.bios ?? 2)
  const file = join(dest, `${shot.name}.png`)
  const send = async (text, settle = SETTLE) => {
    await machine.type(text)
    await machine.advance(settle)
  }

  try {
    await machine.start()

    if (shot.boot === 'cold') await machine.advance(shot.cycles)
    else {
      await machine.boot()
      for (const line of shot.lines ?? []) await send(`${line}\\r`)

      if (shot.program?.endsWith('.bas')) {
        // Typed in the way a reader types it, from the file the chapter shows.
        for (const line of readFileSync(join(ROOT, shot.program), 'utf-8').split('\n')) {
          if (line.trim()) await send(`${line.trim()}\\r`, 400_000)
        }
      } else if (shot.program) {
        const path = join(ROOT, shot.program)
        await machine.load(path.endsWith('.asm') ? await assemble(path) : path)
      }

      const runs = shot.run ?? Boolean(shot.program)
      if (runs) await send('RUN\\r', shot.settle)
      for (const text of shot.sends ?? []) await send(text)
      if (!runs && !shot.sends?.length) await machine.advance(shot.settle ?? SETTLE)
    }

    writeFileSync(file, await machine.png())
    return file
  } finally {
    await machine.stop()
  }
}

async function main() {
  const args = process.argv.slice(2)
  const keep = args.includes('--keep')
  // Re-take every shot into a scratch directory and compare, writing nothing.
  // A red run here means the machine draws something different than it did —
  // a new ROM, a new emulator, or a changed sample — and the fix is to look at
  // the picture and then run without --check.
  const check = args.includes('--check')
  const filters = args.filter((a) => !a.startsWith('--'))

  const shots = filters.length ? SHOTS.filter((s) => filters.some((f) => s.name.includes(f))) : SHOTS
  if (!shots.length) {
    console.error('screens: no shots matched')
    process.exit(1)
  }

  if (shots.some((s) => s.program?.endsWith('.asm')) && spawnSync('cl65', ['--version']).error) {
    console.error('screens: cl65 is not installed — run `npm run preflight`')
    process.exit(1)
  }

  const scratch = check ? mkdtempSync(join(tmpdir(), 'screens-')) : null
  mkdirSync(OUT, { recursive: true })
  let failed = 0
  let drifted = 0

  const jobs = Math.max(2, availableParallelism() - 2)
  await sideBySide(jobs, shots, async (shot, i) => {
    try {
      const file = await takeShot(shot, PORT + i, scratch ?? OUT)
      if (!keep) await scale(file)

      if (check) {
        const committed = join(OUT, `${shot.name}.png`)
        if (!existsSync(committed)) {
          drifted++
          console.log(`DRIFT ${shot.name} — no committed screenshot`)
        } else if (!(await samePicture(committed, file))) {
          drifted++
          console.log(`DRIFT ${shot.name} — the machine draws something else now`)
        } else {
          console.log(`ok   images/screens/${shot.name}.png`)
        }
      } else {
        console.log(`ok   images/screens/${shot.name}.png  (${Math.round(statSync(file).size / 1024)} KB)`)
      }
    } catch (error) {
      failed++
      console.log(`FAIL ${shot.name}`)
      console.log(`       ${error.message}`)
    }
  })

  if (check) {
    rmSync(scratch, { recursive: true, force: true })
    console.log(`\n${shots.length - failed - drifted}/${shots.length} shots current`)
    if (drifted) console.log('Run `npm run screens` and look at what changed before committing.')
    if (failed || drifted) process.exit(1)
    return
  }

  console.log(`\n${shots.length - failed}/${shots.length} shots taken`)
  if (failed) process.exit(1)
}

main().catch((error) => {
  console.error(`screens: ${error.message}`)
  process.exit(1)
})
