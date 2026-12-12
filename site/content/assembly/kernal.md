# The Kernal

The Kernal is the machine's API: {{ kernal.publishedSlots }} routines that
already know how to talk to every chip on the board. Printing a character,
reading a joystick, saving a file, setting the clock — all of it is written,
tested, and sitting in ROM.

It is also what BASIC is built on. `PRINT` ends up in the same routine your
program will call.

## How it works

The first 256 bytes of the Kernal are nothing but jumps:

```asm
$A000  JMP ChroutDispatch
$A003  JMP ChrinImpl
$A006  JMP WriteBufferImpl
...
```

Three bytes each, in a fixed order that has not changed and will not. So
`jsr $A000` prints a character *this* year and next year, even though
`ChroutDispatch` itself will have shuffled up or down the ROM in between.

**Call the slot, never the implementation.** That is the whole contract.

::diagram
---
name: "kernal-table"
caption: "Two jumps instead of one, and the second one is free of your program. That is the price of never having to look an address up again."
---
::

You will not type `$A000` either, because the include file gives every slot a name. This is the one for BIOS 2.x. For 1.x it
is `6502.inc`:

```asm
.include "6502-VDP.inc"

  lda #'!'
  jsr Chrout                    ; the slot at $A000, by name
```

:::details{title="What's at the end of the table"}
{{ kernal.reserved.count }} slots from `{{ kernal.reserved.start }}` to
`{{ kernal.reserved.end }}` are reserved. Each is a real jump to a routine that
does nothing but return, so calling one is harmless today and will do something
useful in a later ROM. Do not put your own code there — that is what the 30 KB
of program RAM is for.
:::

## Calling one

Everything is passed in registers, and the pattern is always the same shape:
put the arguments in A, X and Y, `jsr`, read the answer back out of A, X, Y or
the carry flag.

```asm
  lda #<Message                 ; low byte of the address
  ldy #>Message                 ; high byte
  jsr PrintStr                  ; print until the zero byte

  jsr RtcReadTime               ; A = hours, X = minutes, Y = seconds

  jsr FsLoadFileAddr
  bcs Failed                    ; carry set means it didn't work
```

Three conventions cover nearly all of it:

- **Pointers go in A and Y** — low byte in A, high byte in Y.
- **The carry flag reports success** — clear means it worked. Anything that
  touches the memory card or the serial port answers this way.
- **A routine clobbers what it says it clobbers**, and nothing else. The tables
  below list it per routine; when in doubt, push what you care about.

:::warning{title="Version numbers are cheap; check them"}
`KernalVersion` hands back the major version in A and the minor in X. If your
program depends on something a particular ROM added, check it and say something
polite rather than crashing on an older machine.
:::

## Every routine

Grouped by what it is for, with a link to the chapter that teaches each group.

<<< table kernal-calls

:::card-link
**[Kernal Jump Table card](/cards/kernal-jump-table.html)** — every slot
with its registers, grouped the same way, on two printable pages. There is
[one for BIOS 1.x](/cards/bios-1-kernal-jump-table.html) too.
:::

Next: [hello world](/assembly/hello) — the smallest program that uses any of it.
