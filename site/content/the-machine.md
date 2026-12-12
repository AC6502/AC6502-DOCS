# The Machine

::::machine{name="ace"}
One board, one computer, everything on it — **including the keyboard**. The ACE
is a big board, about as tall as a Commodore 128 and a little narrower, and the
front two-thirds of it is a full mechanical keyboard soldered straight to the
PCB. No cards to fit, no expansion decisions to make.

::photo
---
src: "/images/photos/ace-board.jpg"
alt: "The ACE board from above, without the keyboard: connectors along the back edge, the processor and ROM in the middle, and the CompactFlash adapter at the right."
caption: "An ACE Board Rev 1.0, front to back. Power and the connectors run along the top edge, the processor and the ROM sit in the middle, and the CompactFlash adapter is the small board on the right."
---
::

## The tour

**The big chip in the middle** is a **W65C02S** — the processor. It's a 1970s
design still in production today, running here at 1 MHz. That sounds slow.
It is slow. It's also completely comprehensible, which is the point: there is
nothing happening inside the ACE that you can't eventually understand.

**Next to it, two 32 KB chips.** One is RAM (what your programs live in while
they run); one is ROM, holding the BIOS — BASIC, the Kernal routines that drive
everything else, and a copy of the Apple I's Wozmon. There's another half a megabyte of RAM on board as
well, reached a slice at a time when a program needs more room than BASIC's
32 KB.

**The little black module** near the video connector is the video card: a
**PICO9918 PRO** running **AC6502-PICOVDP** firmware, a video chip written for this
family and driving a plain VGA monitor. That's where the 40×24 text screen
comes from, with a color of its own for every character. Underneath the text it
has four screen layouts up to 320×240, 256 colors on screen out of 4,096, two
layers that scroll independently and 64 sprites — and a program written for the
text and simplest graphics modes of the TMS9918A, the ColecoVision and MSX chip
it grew out of, still runs on it.

**The socketed 28-pin chip** is an **ARMSID** — a drop-in replacement for the
MOS 6581, the sound chip from the Commodore 64. Three voices, real filters, RCA
output to any powered speaker.

**The keys** are 67 Cherry MX switches in a proper typing layout, wired as a
matrix straight into the board. This is your keyboard; nothing needs plugging
in. See [The keyboard](/using/keyboard) for the handful of keys that do
something out of the ordinary.

**The card edge behind the keyboard**, standing up rather than facing out, is
the **cartridge slot**. Cartridges drop into it from above. It's also where the
[KIM keypad](/kim/the-machine) boards go.

**Round the edges:** a VGA connector, RCA audio, two joystick ports, a DB9
serial port, a CompactFlash slot on its own little adapter board, a PS/2 socket,
and a 5 V barrel jack.

**Two switches worth knowing.** The **power switch** does what it says. The
**reset button** sits just above the <kbd>Esc</kbd> key, where you can reach it
without looking — and it is *not* the same as switching off:

- **Reset** restarts BASIC but keeps your program. The header comes back, the
  variables start from nothing, and `LIST` shows the program still there. Use it
  to get out of anything.
- **Power off, then on** is the clean slate. Memory is cleared and BASIC starts
  from scratch.

:::details{title="What the other chips do"}
A **65C22 VIA** handles the joysticks and general-purpose I/O. A **R6551AP ACIA**
with a MAX238 next to it drives the serial port. A **DS1511Y** keeps the time
and date when the power's off, and hangs on to 256 bytes of memory for you.
An **ATmega1284** scans the keyboard and hands keystrokes to the 65C02 — it
also holds the CPU in reset for a quarter of a second at power-on, which is why
the machine comes up cleanly instead of mid-thought.
:::

## The DIP switches and the jumpers

The ACE runs at **1 MHz**, the speed every AC6502 is built and tested at. A
jumper, `J1 PHI2 SELECT`, sets the clock. Leave it on 1 MHz, which is pins 1
and 2.

On a **Rev 1.1** board, pins 2 and 3 run the whole machine at 2 MHz: the
processor, the I/O chips and the sound chip together. That hasn't been tested
the way 1 MHz has, so it's at your own risk. At 2 MHz some memory chips
misread. In testing, an Alliance AS6C62256 at U7, the memory chip the ACE was
first built with, now and then returned a wrong byte at 2 MHz, and the Hitachi
HM62256LP-70 that the ACE is built with now read clean. From version 2.1 on, the
BIOS finds the CompactFlash card at start-up at 2 MHz and reads and writes it
clean there. Versions before 2.1 miss the card at start-up at 2 MHz.

On a **Rev 1.0** board, keep the jumper on 1 MHz. Its sound chip runs at 1 MHz
whatever the jumper says, so at 2 MHz it hears only every other thing the
processor says to it: music loses notes, and the BIOS finds the sound chip on
some starts and not on others.

A Rev 1.1 board also has two solder jumpers beside the serial chip, `JP1` and
`JP2`. Leave them open: the R6551AP the ACE is built with doesn't need them.
They're for a Rockwell R65C51P1 or R65C51P2 in its place, which needs both
closed before its clock will start.

The eight-way DIP switch marked **IO ENABLE** has one position for each of the
machine's eight I/O sections — banked RAM, clock, storage, serial, joysticks,
sound, video. Leave them all on. They're there for fault-finding: switch a
section off and the ACE boots without it, which is a quick way to work out
which part is misbehaving.

## What's on the board

<<< table ace-parts

:::details{title="Building one yourself"}
The ACE is open hardware — the KiCad project, the bill of materials and the
production files are all in the
[AC6502-ACE repository](https://github.com/AC6502/AC6502-ACE). A few things worth
knowing before you order boards:

<<< table ace-notes

Board revisions to date:

<<< table ace-revisions
:::

:::card-link
**[AC6502-ACE card](/cards/ace.html)** — this chapter, the memory map and
the first things to type, on two printable pages. The
[card index](/reference) has the rest.
:::

## Next

[Setting up](/setting-up) — what to plug in, and in what order.
::::

::::machine{name="cob"}
The first machine in the family, and still the best one to build if you want to
*see* how a 6502 computer works.

::photo
---
src: "/images/photos/cob.jpg"
alt: "A backplane seen from the side with about a dozen cards standing upright in its slots, each labeled along its top edge."
caption: "A COB Rev 1.0 with its cards in, on a Backplane Pro. Every card is one job — processor, memory, video, sound, storage — and every card comes out."
---
::

There is no motherboard here. A passive backplane carries the bus across five
slots and nothing else; every function is a card you choose to fit. Want video?
Fit the VGA card. Don't need sound? Leave the slot empty. The machine boots
either way — the BIOS looks around at startup, notes what it found, and does
without whatever isn't there.

Five slots not enough? A Backplane Helper chains another backplane onto the
first, and you can keep chaining. Nothing in the design caps it — the limit is
how far the bus will carry before the signals give up.

Building it one card at a time is how the whole architecture got proved, and
it's why the rest of the family works the way it does. If you're laying out your
own 6502 board, this is the reference design to read.

## The backplanes

<<< table cob-boards

Power comes in on a DC barrel jack; the Backplane Pro Rev 1.1 adds an on-board
power switch and moves to all through-hole parts, which makes it a much
friendlier first build.

## The card catalog

<<< table cob-cards

Several come in a **Pro** variant, which is generally the later, better-behaved
revision. The **Blinkenlights Card** does nothing useful and is worth fitting
anyway.

## A minimum machine

CPU Card, Memory Card, and either a VGA Card or a Serial Card so there's
somewhere to put the prompt. That's a working computer with BASIC on it.
Everything else is an upgrade.

## Where to get it

Schematics, board files, bills of materials and the keyboard controller
firmware are all in the
[AC6502-COB repository](https://github.com/AC6502/AC6502-COB). The printable
reference sheet is [here](/cards/cob.html).

The COB's cards are also what you'd use to build a
[standalone KIM](/kim/the-machine#building-a-kim-on-its-own).

:::card-link
**[AC6502-COB card](/cards/cob.html)** — the machine on two printable
pages. The [card index](/reference) has the rest.
:::
::::

::::machine{name="dev"}
The machine with no processor chip in it.

::photo
---
src: "/images/photos/dev.jpg"
alt: "Two boards side by side on a plate: one with a Teensy module and a row of four buttons, the other carrying a small color LCD."
caption: "The first DEV: a DEV Board Rev 1.0, with the buttons, beside the DEV Output Board Rev 1.0, since retired. A DEV now drives a Backplane and real cards."
---
::

Where the CPU socket would be, the DEV Board has a **Teensy 4.1** running a
65C02 core of its own, one clock cycle at a time, wired to a real bus through
level shifters. The ROM, the RAM and most of the cards are inside the Teensy.
The video card, the sound card and any card you add are real, on a Backplane
from the [COB](/cob/the-machine), and each bus cycle to one of them goes out at its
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

The [VCS](/vcs/the-machine)'s Output Board, its video and sound chips on one board,
works on the bus connector in the Backplane's place.

## Where to get it

[AC6502-DEV repository](https://github.com/AC6502/AC6502-DEV) — schematics, board
files, build guides, and the Teensy firmware. The printable reference sheet is
[here](/cards/dev.html).

The CPU core is the DEV's own, a W65C02S written for it, and tested cycle by
cycle against Tom Harte's `wdc65c02` suite.

:::card-link
**[AC6502-DEV card](/cards/dev.html)** — the machine on two printable
pages. The [card index](/reference) has the rest.
:::
::::

::::machine{name="kim"}
Three small boards turn an ACE into a machine built in the likeness of the
**KIM-1** — the 1976 single-board computer that taught a generation what a
microprocessor was. Twenty-four keys, a two-line display, and nothing between
you and the bytes.

A cousin, not a clone. It works the way a KIM-1 works — key an address, key the
bytes, press run — but the ROM on the Keypad Card is the **KC Monitor**,
written for this board, and not MOS Technology's. A listing out of a 1976 KIM-1
manual will not run here, and the keys are not where that manual says they are.
What carries over is the way you program the thing, which is the part that was
worth having.

::photo
---
src: "/images/photos/kim.jpg"
alt: "A KIM from above: a 6502 Main Board with its cards, a two-line LCD showing the KIM Monitor banner above a keypad of 24 keys, and a breadboard wired with a row of LEDs."
caption: "Twenty-four keys and a two-line display. That is the whole add-on, here on a KIM Rev 1.0 built from separate boards, with a breadboard on the bus."
---
::

## What you need

| Board | What it does |
|---|---|
| **Keypad Card** | Plugs into the ACE's cartridge slot. Carries the ROM and the chip that talks to the other two. |
| **Keypad LCD Helper** | The 16×2 display. Sits on the Keypad Card. |
| **Keypad Helper** | The 24 keys. Sits on the LCD Helper, or straight on the Keypad Card if you'd rather have no display. |

They stack. All three are in the
[AC6502-KIM repository](https://github.com/AC6502/AC6502-KIM) with schematics,
board files and a bill of materials.

## Plugging it in

Power off. Keypad Card into the cartridge slot, LCD Helper onto the Keypad
Card, keypad onto the LCD Helper. Power on.

You won't get BASIC. The display comes up on `--ESC TO START--` and holds there
until you press `ESC`, which is the only key it takes. Then you're in the **KC
Monitor** — an address on the left of the display, the byte at that address on
the right, and a keypad that edits it. That's the whole interface, and it's the
point.

To go back to being an ACE, pull the card out.

:::details{title="Why BASIC disappears"}
The Keypad Card doesn't sit politely in an I/O slot the way everything else in
the family does — it takes over the top of the memory map. Its own ROM replaces
BASIC, the Monitor and Wozmon, and it installs its own startup vectors, so the
machine boots into the KC Monitor rather than into BASIC.

What it *doesn't* replace is the BIOS Kernal underneath, which stays exactly
where it is and stays callable. Programs you write on the keypad can still ask
the Kernal to print a character, read the clock, or talk to the serial port.

This takeover is also why the KIM has an emulator of its own rather than a
setting in the ACE's. From the CPU's point of view it is a different machine,
running different firmware, with a keypad and a two-line display where the
video and the keyboard used to be.
:::

## Using the keypad

Sixteen of the keys are the hex digits `0`–`F`. The other eight move you around
and do things:

- **`◄` and `►`** step back and forward one address. **`PGUP`** and **`PGDN`**
  do the same thing in jumps of 256.
- **`INS`** switches between *reading* memory and *editing* it. In edit mode,
  keying two hex digits writes a byte and `►` moves on.
- **`DEL`** writes `$00` at the address you're on.
- **`▲`** runs the code at the address on the display.
- **`ESC`** starts the machine at the splash, and afterwards stops a running
  program and comes back to the monitor.

The hex keys do double duty: while you're navigating, each one you press shifts
into the address a nibble at a time, KIM-1 style — key `0`, `8`, `0`, `0` and
you're looking at `$0800`.

So the loop is: key in an address, press `INS`, type your program two hex
digits at a time, key the start address back in, press `▲`. That's how
programming worked in 1976, and doing it once will change how you think about
the machine.

`▲` runs your code as a subroutine, so an `RTS` at the end lands you back at
the monitor with everything intact.

## Two programs to type in

Both of these want eight LEDs at `$9400` — the traditional first thing to
build, and a row on a breadboard is perfect for it. The LEDs can't hang off the
bus by themselves, though: something has to notice the write and hold the byte
afterwards. That is all the demo circuit does. A `74HC138` picks `$9400` out of
the eight I/O slots, a couple of gates turn a write to it into a latch pulse,
and a `74HC373` holds the byte on eight LEDs behind 330 Ω resistors. Four
chips, jumper wires from the bus, and an evening.

:::card-link
**[LED demo schematic (PDF)](/schematics/kim-demo.pdf)** — one page, every
part and every bus pin. The KiCad project it was drawn in is
[in this site's repository](https://github.com/AC6502/AC6502-DOCS/tree/main/assets/kim-demo)
if you'd rather change it than copy it.
:::

**Binary counter** — counts 0 to 255 in binary on the LEDs, about twice a
second, then rolls over and starts again. Eighteen bytes.
[Type-in card →](/cards/archive/kim-led-binary-counter.html)

**KITT scanner** — one lit LED sweeps left and right across the row, like the
front of the car in *Knight Rider*. Thirty-eight bytes, fourteen of which are a
table of patterns rather than code. [Type-in card →](/cards/archive/kim-led-kitt-scanner.html)

Each card has the bytes laid out in a grid to key in, the assembly source they
came from, and the steps to run them.

## A KIM to key them into

You don't need the boards to try this, and you don't need the breadboard
either. Here is a KIM with the LED circuit already on the bus at `$9400`:

::kim
---
breadboard: "led-latch"
caption: "A KIM, with eight LEDs on the bus. Click the pad once to give it the keyboard, then key a program in."
keys: ESC
---
::

Open a card in another tab and work down its grid: key `0800`, press `INS`, then
each byte followed by `►`. `INS` again at the end, `0800` once more, and `▲`.
`ESC` brings you back.

Click the pad and your own keyboard works too — the number and letter keys are
the hex digits, <kbd>Esc</kbd>, <kbd>Insert</kbd>, <kbd>Delete</kbd>,
<kbd>PgUp</kbd> and <kbd>PgDn</kbd> are the keys they're named after, and the
left, right and up arrows are `◄`, `►` and `▲`. Eighteen bytes go in faster
than you'd think.

The **TERM / BREADBOARD** switch in the bar underneath chooses what is beside the
display and the pad. **TERM** is the serial monitor described in the next section, on
the same machine at the same time. **BREADBOARD** is whatever is on the bus, which here
is the eight LEDs. On a phone there's room for one of the three at a time, and the
switch has **KIM**, for the display and the pad, as well. Switching only changes what you are looking at: a program counting
on the LEDs goes on counting while you watch the terminal.

The **⌨** button puts a keyboard on the screen for the terminal, and on a phone
or tablet it opens by itself. A KIM has no keyboard of its own, so what you type
there goes down the serial line rather than to the pad — it is
[the ACE's 67 keys](/using/keyboard) standing in for a board on the other end of
the cable, Shift and Ctrl sticky so a finger can reach them. The pad needs none
of that: it is drawn at every size and takes a finger as it is.

There's a full version at <https://kimulator.ac6502.org/>, wide
enough on a desktop to stand all four panels beside each other with no switch,
and a desktop application on
[its releases page](https://github.com/AC6502/AC6502-KIMULATOR) that can load
your own `KC Monitor.bin` and attach a real serial port.

Both run the KIM at 1 MHz, and both have a **CPU CLOCK** setting that offers
2 MHz as well. Its note says why to leave it alone: "1 MHz is the AC6502
standard, and the KIM is tested at it. 2 MHz is untested on the KIM."

## The serial monitor

Fit a serial cable ([Serial and a terminal](/using/serial)) and the KC Monitor
gives you a Wozmon-compatible monitor over it at the same time as the keypad —
so you can examine and change memory from a laptop and from the keys at once.
Handy when you're typing in something longer than a few bytes.

The commands are Wozmon's: `0800` shows the byte at an address, `0800.0810` a
range, `0800: A9 41` deposits, and `0800 R` runs the program there. That last
one is a subroutine call, exactly as `▲` is on the pad, so a program ending in
`RTS` comes back to a fresh `>` prompt with the machine still yours. The two
consoles agree about what running a program means.

The terminal gets the same `--ESC TO START--` splash, and <kbd>Esc</kbd> typed
there does what `ESC` on the pad does: either one starts the machine, and both
consoles come up together. The `>` prompt follows, so a prompt in the terminal
means the monitor is reading you. Anything sent before that press is thrown
away, so start the machine first and paste afterwards.

## Building a KIM on its own

You don't have to start from an ACE. The KIM predates it, and the original
recipe is a stack of COB cards:

- **Backplane** (or Backplane Pro) + **CPU Card** + **Memory Card**, or the
  **Main Board** from the VCS project in place of all three
- **Backplane Helper** and, usually, a **Serial Card**
- The same three keypad boards above

That build is a KIM and nothing else — no video, no sound, no BASIC. It's a
lovely object and a genuinely good way to learn the 65C02. The full parts list
and the wiring are in the
[AC6502-KIM repository](https://github.com/AC6502/AC6502-KIM); the cards it needs
come from [COB](/cob/the-machine).

:::card-link
**[AC6502-KIM card](/cards/kim.html)** — the boards, the overlay and the pad,
on two printable pages. The **[Keypad Mapping card](/cards/keypad-mapping.html)**
has all twenty-four keycodes; [the keypad map](/reference/keypad-map) explains
them.
:::
::::

::::machine{name="vcs"}
A games console. Cartridge in the slot, joysticks plugged in, no disk and no
serial port — you switch it on and it plays.

::photo
---
src: "/images/photos/vcs.jpg"
alt: "Three boards on a plate with a ROM cartridge standing upright in a slot at the front, its label reading EhBASIC."
caption: "A VCS Rev 1.0, as three boards, with a cartridge in the slot. Push it in, switch on, and whatever is on the ROM is what the machine runs."
---
::

The VCS is where the family first stopped being a stack of cards. Three boards
instead of nine:

- **Main Board** — 65C02, 32 KB of RAM, 32 KB of ROM, clock and reset. Powered
  over USB-C. It carries the bus for the other two.
- **Input Board** — matrix keyboard, PS/2 keyboard and both joysticks, through a
  65C22 VIA with an ATmega1284 doing the scanning.
- **Output Board** — VGA video and SID audio.

That consolidation is the direct ancestor of the ACE, which does the same job
with one board instead of three.

## Cartridges

Programs arrive on **ROM Carts** — a small board with an EEPROM on it that
overlays the top of the memory map and takes over at reset. The slot is a card
edge on the board itself, facing up, so a cartridge stands vertically in it
rather than sliding in from the front. There's no CompactFlash slot and no
serial port on a VCS: the cartridge is the storage.

Two cartridge revisions exist, differing in which memory parts they accept.
[AC6502-CRT](https://github.com/AC6502/AC6502-CRT) is the template project for
writing one.

### The Flash Cart

There is a second kind of cartridge, for when 16 KB is not enough. The **Flash
Cart** is one board built in four sizes from 128 KB to 1 MB, and it holds all
of it in the same 16 KB of address space by switching an 8 KB window at
`$C000–$DFFF` between banks, with a fixed 8 KB at `$E000–$FFFF` that the
vectors live in.

It is all surface mount — the flash is soldered down, not socketed — so it is
programmed two ways, neither of which involves taking a chip out:

- **In circuit**, through the card edge, by the **Flash Helper**: an Arduino
  Mega 2560 with a shield on it carrying the same card-edge connector the Main
  Board uses. [Onto real hardware](/crossdev/to-hardware#programming-a-flash-cart)
  is the procedure.
- **By the 6502 itself.** The chip takes command sequences over the same bus
  the machine reads it with, so a game can erase a sector and program a byte
  while it runs. That is how a cartridge keeps a high score table with no
  memory card anywhere. [Bigger cartridges](/assembly/flash-carts#saving) has
  the routine.

**The ROM Cart is not replaced.** Every 32 KB image that works today still
works, still builds the same way, and still goes in the same slot. A Flash Cart
is what you reach for when a game has outgrown one, and `6502-flash layout`
puts an existing 16 KB game onto one unchanged.

Neither board has a repository of its own: both are part of the
[AC6502-VCS project](https://github.com/AC6502/AC6502-VCS), alongside the three
machine boards. The cart is under
[`Hardware/Flash Cart/`](https://github.com/AC6502/AC6502-VCS/tree/main/Hardware/Flash%20Cart),
whose `DESIGN.md` covers the mapper and the programming sequences in full; the
Flash Helper is under
[`Hardware/Flash Helper/`](https://github.com/AC6502/AC6502-VCS/tree/main/Hardware/Flash%20Helper),
and the sketch it runs together with the `6502-flash` command that drives it
are under
[`Firmware/FH Programmer/`](https://github.com/AC6502/AC6502-VCS/tree/main/Firmware/FH%20Programmer).

:::tip{title="The ACE takes the same cartridges"}
The ACE has a cartridge slot too, so anything built for the VCS runs there —
and the same slot is what the [KIM keypad](/kim/the-machine) plugs into.
:::

## Joysticks

The VCS reads its two sticks through the same VIA ports as the keyboard
encoder, rather than giving them connectors of their own — they come in on the
`J1` and `J2` port headers. `J1` reads as `JOY(1)` and `J2` as `JOY(2)`.

## Where to get it

[AC6502-VCS repository](https://github.com/AC6502/AC6502-VCS) — the three
machine boards, both kinds of cartridge, the Flash Helper that programs one of
them, the input firmware and the bills of materials for all of it. The
printable reference sheet is [here](/cards/vcs.html).

The Main Board is also one of the two ways to build a
[standalone KIM](/kim/the-machine#building-a-kim-on-its-own).

:::card-link
**[AC6502-VCS card](/cards/vcs.html)** — the machine on two printable
pages. The [card index](/reference) has the rest.
:::
::::
