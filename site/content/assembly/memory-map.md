# The Memory Map in Full

Sixty-four kilobytes of address space, and every one of them is already spoken
for. Here is who owns what.

## The whole thing at a glance

::bios{v="2"}
<<< table memory-map
::

::bios{v="1"}
<<< table memory-map-1
::

The bottom 32 KB is RAM, the top 24 KB is ROM, and the eight kilobytes between
them are where the cards live — one kilobyte each.

:::warning{title="`$8000` is not memory"}
Reading or writing an address in the hardware window talks to a *chip*, not to
storage. A stray write there can change the screen mode, retune a voice, or
select a different bank of RAM. Everything in this range is described in
[What's fitted](/assembly/detection).
:::

## Zero page

The first 256 bytes, where every access is a byte shorter and a cycle faster.

| From | To | Whose |
|---|---|---|
| `$00` | `$39` | The ROM's: the Kernal's pointers and transfer state, and BASIC's working space |
| `$3A` | `$FF` | **Yours.** 198 bytes. |

Which means it is yours *once your program is the thing running*. Underneath a
running BASIC the interpreter is using that space as it goes, so a BASIC
program that poked a value into zero page would find it gone a moment later.
Machine code loaded and started from BASIC is fine: BASIC is sitting still
while you run.

:::details{title="What the Kernal keeps down there"}
<<< table zero-page
:::

::diagram
---
name: "zero-page"
caption: "The Kernal has the first fifty-eight bytes. The other 198 are yours, and they are the fastest memory on the machine."
---
::

## The rest of the low RAM

**`$0100–$01FF` — the stack.** 256 bytes, growing down from `$01FF`. BASIC
keeps its `FOR` and `GOSUB` frames here too, which is why deep nesting runs out
of memory rather than slowing down.

**`$0200–$02FF` — the keyboard ring buffer.** Keys and serial bytes land here
the moment they arrive, put there by the interrupt handler.
[`Chrin`](/assembly/console) takes them out again.

**`$0300–$03FF` — the Kernal's variables.** Interrupt vectors, the cursor, what
hardware was found, the current disk, the cartridge boot vector. The named ones
you are most likely to want are below.

**`$0400–$05FF` — BASIC's line buffers.** The raw line you typed and the
tokenized version of it.

**`$0600–$07FF` — the card sector buffer.** 512 bytes, and **any filesystem
call overwrites it**. It is tempting free memory when BASIC is not doing
anything, and it is a trap the first time your program saves a file.

**`$0800–$7FFF` — yours.** About 30 KB. A `.prg` loads at `$0800`; a BASIC
program lives there too, which is why the two cannot be resident at once.

## The Kernal's variables

<<< table kernal-variables

## The hardware window

Eight slots of one kilobyte each, from `$8000` to `$9FFF`, one per card.

<<< table slots

::diagram
---
name: "io-slots"
caption: "One kilobyte per slot, in the order the detection bits come in. A card that is not fitted leaves its slot reading nothing in particular — which is what HW_PRESENT is for."
---
::

## The ROM

The first 256 bytes of the Kernal are the jump table — the only addresses in
the whole ROM you should ever write down.

::bios{v="2"}
The Kernal runs on from there to `$BFFF`, and BASIC takes everything from `$C000` to just below Wozmon.

What the ROM does *not* hold is a character set. The letters on the screen are
the video card's own, loaded into the card's memory when the console starts, so
changing how a character looks is a job for the card rather than for ROM
([The screen](/assembly/video)).
::

::bios{v="1"}
The Kernal runs on from there to `$B7FF`. `$B800` upwards is the character set,
which is worth knowing about because you can read it, copy it, and change it
([The screen](/assembly/video)). BASIC is from `$C000`, and [the Monitor](/using/monitor) from `$EE00` to just below
Wozmon.
::

`$FF00` is Wozmon, Steve Wozniak's 250-byte monitor from the Apple I, kept
because it fits and because it is a lovely thing to have. `SYS 65280` from
BASIC reaches it — [Reaching the machine](/basic/machine#wozmon) shows it
working.

::diagram
---
name: "memory-map"
caption: "The whole 64K, bottom to top. The bands are not to scale — at 64K in a page-height strip, zero page would be two pixels."
---
::

:::card-link
**[Memory Map card](/cards/memory-map.html)** — the whole address space and
every I/O register on the board, on three printable pages. There is
[one for BIOS 1.x](/cards/bios-1-memory-map.html) too.
:::

Next: [the Kernal](/assembly/kernal) — the routines that live in that ROM.
