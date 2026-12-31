# Writing a Cartridge

A cartridge is a program in ROM that owns the machine. Plug one into the
cartridge slot and it boots instead of BASIC, with no loading, no waiting, and
no memory card required. It is how you ship a game.

The [`AC6502-CRT` template](https://github.com/AC6502/AC6502-CRT) is a working
one; this chapter is what it is doing and why.

## What a cartridge replaces

The ROM in the cartridge overlays `$C000–$FFFF`:

| | |
|---|---|
| `$A000–$BFFF` | The Kernal — **still there**, still callable. With BIOS 1.x, the character set is here too, from `$B800` |
| `$C000–$FFF9` | **Yours**, in place of BASIC, Wozmon and, with BIOS 1.x, the Monitor |
| `$FFFA–$FFFF` | The processor's NMI, reset and interrupt vectors — now yours to supply |

<small>On a [Flash Cart](/assembly/flash-carts) the middle row splits in two:
`$C000–$DFFF` becomes a window onto one bank at a time, and `$E000–$FFF9`
stays put. The vectors do not move.</small>

So you lose BASIC and gain 16 KB of ROM, and you keep every Kernal routine in
this section. That is the trade, and for a finished program it is a good one.

Sixteen kilobytes is what a fixed cartridge holds, and for most cartridges
that is the right amount. A game that outgrows 16 KB can move to a Flash Cart
instead, which gives up the fixed 16 KB in exchange for an 8 KB window onto
one bank at a time with up to a megabyte behind it. A Flash Cart can also
write to itself, so a game on one can save. The next chapter,
[Bigger cartridges](/assembly/flash-carts), covers all of that; everything on
this page still applies to a Flash Cart as well.

::diagram
---
name: "cartridge-overlay"
caption: "The top 16K becomes yours, including the vectors. Everything below it is untouched, which is why a cartridge can still call the Kernal."
---
::

## Booting

Because the reset vector is inside your ROM, **your code is what the processor
runs first**. Nothing has been initialized. The stack pointer is undefined,
interrupts are off, no card has been probed, and there is no console.

The first four instructions are therefore always the same:

```asm
CartReset:
  ldx #$ff
  txs                           ; the stack pointer is yours to set
  jsr KernalInit                ; probe and start every card
  cli                           ; interrupts on
  ; ... and now the machine is as awake as BASIC would have found it
```

`KernalInit` does everything the normal power-on does **except** three things,
which it deliberately leaves to you: it does not reset the stack pointer, it
does not enable interrupts, and it prints nothing. The first two are the two lines above. The third is the point of
writing a cartridge.

::bios{v="2"}
It does not even bring the text screen up. The video card is left exactly as it
comes out of its own reset, and the console appears the first time anything is
printed — `Chrout`, `PrintStr`, `VideoClear` or `VideoSetCursor` all do it, and
clear the screen as they go. A cartridge that draws its own title screen can
program the card before that ever happens.
::

::bios{v="1"}
It does leave the video card in text mode, with the character set loaded and an empty screen, ready for the first thing you
print.
::

A friendlier variant adds the noise the machine normally makes, so a player
knows it is alive:

```asm
CartReset:
  ldx #$ff
  txs
  jsr KernalInit
  jsr Beep                      ; silent if there is no sound card
  cli
  jmp Main
```

## The vectors

You own `$FFFA–$FFFF`, so you supply all three. The template's answer is to
bounce straight back through the RAM vectors that `KernalInit` has already
filled in:

```asm
IrqTrampoline:
  jmp (IRQ_PTR)
NmiTrampoline:
  jmp (NMI_PTR)

.segment "VECTORS"
.word NmiTrampoline
.word CartReset
.word IrqTrampoline
```

Four instructions, and your cartridge has a working keyboard and working serial
input without writing a single interrupt handler. Replace either trampoline
when you want the interrupt yourself — [Interrupts](/assembly/interrupts) has
the rules.

:::warning{title="Catch your own `BRK`"}
`KernalInit` points `BRK_PTR` at the ROM's own routine. That ends in BASIC with BIOS 2.x, and in the Monitor with 1.x,
and a cartridge has replaced both. If your cartridge can ever reach
a `BRK`, point `BRK_PTR` at a handler of your own after `KernalInit`.
:::

:::warning{title="There is no going back"}
There is no BASIC underneath a cartridge and no `rts` that means anything: the
reset vector is where your program came from, not a subroutine call. A
cartridge's main loop runs for ever, and "quit" means resetting the machine.
:::

## The other way in: `BOOT_VECTOR`

Not every cartridge wants to replace the machine. `BOOT_VECTOR` at `$035B` is a
two-byte hook the normal power-on checks: if it is non-zero, the machine jumps
through it instead of going on to start BASIC.

That is the polite version of taking over — the machine has already probed
every card, and you are stepping in just before BASIC would have started.

:::warning{title="`KernalInit` clears it"}
The boot sequence is: reset the stack, `KernalInit`, beep, *then* look at
`BOOT_VECTOR`. And `KernalInit` zeroes `BOOT_VECTOR` as part of setting up.

So a cartridge that sets the hook and then calls `KernalInit` has just wiped
it. Set it **after** the init call, or from a program that runs later — which
is what makes it useful for a loader on the memory card, rather than for a
cartridge that owns the reset vector anyway.
:::

## Say what it needs

Somebody else's machine may not have what yours has, so a cartridge should say what it needs. It does that twice: on its
label, in [the cartridge symbols](/reference/cartridge-symbols), and on the screen as it starts.

:symbols{of="TMS or VDP, JOY or KEY, SID outline"}

That label is for a game that must have a screen and a joystick or a keyboard, and plays without sound if there is no SID. The
template does the rest with one line near the top of `Cart.asm`, which names the solid symbols:

```asm
NEEDS = HW_VID | HW_GPIO
```

After `KernalInit`, the cartridge looks in [`HW_PRESENT`](/assembly/detection) for every part in `NEEDS`. If one is missing, it
prints the label's word for it, and stops. With no keyboard or joystick port, this one says:

```output
NEEDS VIA
```

<<< table cartridge-needs

- **Leave the outline symbols out.** The cartridge works without those parts, so check `HW_PRESENT` where you use them.
- **A joystick and a keyboard are both `VIA`,** the chip that reads them. The machine can't tell what is plugged into it.
- **Paddles are `SID` or `VIA`,** whichever reads them. `PAD` is on the label only.
- **With no video card,** the message goes to the serial port.
- **It doesn't check the speed or the BIOS.** Nothing in the machine reports its speed, so only the label can. `KernalVersion`
  gives [the BIOS's version](/assembly/detection#which-rom-am-i-on).
- **`NEEDS = 0`,** as the template comes, checks for nothing.

To see the message, leave the part out of the emulator. `--headless` runs it in the terminal, with no screen, so this game
misses its video card too:

```sh
6502 run --headless --empty via --cart Cart.crt
```

```output
NEEDS VIA TMS/VDP
```

## A cartridge written for BIOS 1.x :bios-tag{v="2"}

Most cartridges written for BIOS 1.x run on 2.x too.
One that only calls the Kernal runs as it always did. So does one that
programs the video chip itself from the start, register by register, in its text mode or its
first graphics mode: that is exactly how `KernalInit` leaves the card, and the
card still answers to those registers — text mode and Graphics I. The chip's
other two modes, Graphics II and Multicolor, are gone, and a cartridge that uses
either will draw the wrong picture. [Programs for the TMS9918A](/picovdp/tms9918a) has everything that differs.

A cartridge that programs the chip itself must not do two things:

- **Print, or call `InitVideo`, first.** In 2.x, either one brings up the video card's own text screen. From then on the chip's
  old registers no longer choose the mode, and the cartridge's picture never appears. It needs neither: `KernalInit` has
  already put the letters in the video card's memory, with either BIOS.
- **Copy the character set out of ROM.** BIOS 1.x has it at `$B800`. In 2.x that space is Kernal, and the letters live
  in the video card. `InitVideo` puts the card's own set back in place, which is
  the way to get text on the screen again after drawing over it.

## Building one

The template's linker configuration puts your code in a `CART` segment at
`$C000` and the vectors in a `VECTORS` segment at `$FFFA`, and produces a
16 KB image ready for an EEPROM. The differences from a program build are all
in that file — [The linker config](/crossdev/linker) walks through it.

To try it before you burn anything:

```sh
6502 run --cart Cart.crt
```

which boots the emulator with the cartridge in the slot, exactly as the real
machine will. [Onto real hardware](/crossdev/to-hardware) covers the burning.

:::tip{title="Keep the ROM read-only in your head"}
Everything in `$C000–$FFFF` is ROM: your tables are readable, your variables
are not. Anything that changes lives in RAM — zero page from `$3A`, and the
whole of `$0800–$7FFF`, which no longer has a BASIC program in it.
:::

Next: [bigger cartridges](/assembly/flash-carts).
