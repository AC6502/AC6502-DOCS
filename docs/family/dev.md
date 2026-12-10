# DEV — Development Environment Vehicle

::: info The DEV runs BIOS 1.8
The DEV's video is a TMS9918A, on a VGA Card.
It runs BIOS 1.8, not the BIOS 2.2 this guide describes, so its programming
reference — the Monitor, the TMS9918A's screen modes, the BIOS it boots — is the
[BIOS 1.6 edition](https://acwright.github.io/6502-DOCS/v1/family/dev) of this guide,
which holds for 1.8: 1.7 changed two of the boot probes, and 1.8 adds the
three changes BIOS 2.2 brought, among them a `GOTO` that runs from the prompt
and [the serial mirror](/using/serial#the-serial-mirror).
The rest of this page is about the machine itself, and holds either way.
:::

The machine with no processor chip in it.

<Figure
  src="/images/photos/dev.jpg"
  alt="Two boards side by side on a plate: one with a Teensy module and a row of four buttons, the other carrying a small color LCD."
  caption="The first DEV: a DEV Board Rev 1.0, with the buttons, beside the DEV Output Board Rev 1.0, since retired. A DEV now drives a Backplane and real cards."
/>

Where the CPU socket would be, the DEV Board has a **Teensy 4.1** running a
65C02 core of its own, one clock cycle at a time, wired to a real bus through
level shifters. The ROM, the RAM and most of the cards are inside the Teensy.
The video card, the sound card and any card you add are real, on a Backplane
from the [COB](/family/cob), and each bus cycle to one of them goes out at its
proper time, with a steady `PHI2`, as a real CPU's would.

A program that keeps to the Teensy's own memory and cards runs at 1 MHz. A
program busy on the video or sound card runs a little slower, because each of
those bus cycles costs the Teensy nearly two clock periods: a game runs at about
85% of 1 MHz. Every cycle still comes out right.

What you gain is control. Four buttons on the board:

- **Run/Stop**: halt the processor mid-program, with the bus frozen where it is
- **Step**: advance one instruction at a time and watch what changes
- **Clock**: slow the clock down a step at a time, from 1 MHz to 1 Hz, then back to 1 MHz
- **Reset**

Real silicon won't let you do any of that. It is the quickest way to find out
why a program, or a card, isn't working.

## The machine on your network

Plug the DEV into your network and it answers as `6502.local`, with a control
page: run, stop and step, the registers and the last bus cycles, memory, the
files on its SD card, uploads, and a switch for each card it stands in for. The
same commands go over its USB ports and over the network as one line each, for
your own scripts.

## What else is on it

An SD card slot for ROMs, cartridges, programs and the Storage Card's disk, a
USB host port for a keyboard or an Xbox controller, and a clock kept by a
battery. A bus connector takes the Backplane's ribbon, and a card slot on the
board takes one more card. Each card the Teensy stands in for can be switched
off, so that a real one takes its window.

The [VCS](/family/vcs)'s Output Board, its video and sound chips on one board,
works on the bus connector in the Backplane's place.

## Where to get it

[AC6502-DEV repository](https://github.com/AC6502/AC6502-DEV) — schematics, board
files, build guides, and the Teensy firmware. The printable reference sheet is
[here](/cards/dev.html).

The CPU core is the DEV's own, a W65C02S written for it, and tested cycle by
cycle against Tom Harte's `wdc65c02` suite.

<div class="card-link">

📄 **[AC6502-DEV card](/cards/dev.html)** — the machine on two printable
pages. The [card index](/reference/) has the rest.

</div>
