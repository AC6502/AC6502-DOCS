---
bios: 2
---

# Frames and Interrupts

The card draws sixty pictures a second, from the top line to the bottom, and it never stops. Knowing where it has got to is how a
program changes things without the change showing, or makes the top half of the screen do something the bottom half doesn't.

## One frame

Each frame is 262 lines, and 240 of them are on the screen. A line takes 64 millionths of a second, which is 64 cycles at 1 MHz.

::diagram{name="picovdp-frame" caption="One frame, from left to right. The numbers above each bar are the line numbers a program sees. They start at the top of the picture, not the top of the screen. Off is the time the monitor takes to get back to the top."}
::

A program counts lines from **the top of the picture**. So line 80 is ten rows of cells down in any layout, whether or not there
is a border above it. In Text and Compact, the border above the picture is the end of the count, 238 to 261.

`STAT2` is the line being drawn, and bit 0 of `STAT3` is set between pictures.

## The gap between pictures

From the end of one picture to the top of the next is the **vertical blank**. Nothing is being drawn from your tables then, so it
is the time to change them.

<<< table picovdp-blank

That is the price of a full-height picture. In Graphics and Full there is time to move every sprite and scroll both layers, but not
to write a whole name table, which takes about 8,600 cycles in a quick loop. For that:

- **Turn the display off,** build the screen, and turn it on again
- **Build it somewhere else** in the card's memory, and [change `L0NAME` in the gap](/picovdp/memory#two-of-everything)
- **Follow the line down.** Once the card has drawn the top half, the top half is yours until the next picture

`WaitVBlank` returns as the gap begins, and so does BASIC's `VSYNC`.

## When a change shows

The card works one line ahead. As it starts to show a line, it reads the registers, the tables and the palette, and draws the
next. So a change made while line 80 is on the screen shows from line 82.

A change of layout works the same way. It shows as a torn picture if you make it part way down, so make it with the display off.

## Interrupts

The card can interrupt the 65C02 for four reasons, each with a bit in `IRQEN`:

| Bit | Name | When | How often |
|---|---|---|---|
| 0 | `VC_IRQ_VBLANK` | The picture has ended: line 192 in Text and Compact, and 240 in Graphics and Full | Once a frame |
| 1 | `VC_IRQ_SCANLINE` | The line in `IRQLINE` begins | Every time the card reaches it. The handler can write another for later in the same picture |
| 2 | `VC_IRQ_OVERFLOW` | A line has more sprites than `SPRLIMIT` | Once a frame, at the first |
| 3 | `VC_IRQ_COLLISION` | Two sprites touch | Once a frame, at the first |

`IRQLINE` reaches line 255. The last six lines are never in the picture.

A handler reads `STAT1` to find out which it was. That also tells the card it has been heard, and the card goes on asking until
it has. `STAT1` shows only what is switched on in `IRQEN`.

**`STAT0` isn't the same.** Its flags set whether or not `IRQEN` is on, so a program with no handler can watch them. Reading `STAT0`
clears them, and clears the same things in `STAT1`. Reading `STAT1` leaves `STAT0` alone. So let the handler read `STAT1`, through
port B, and leave `STAT0` to the rest of the program.

[Interrupts](/assembly/interrupts#the-video-card-s-interrupts) has how to put a handler in place, and the order to do it in.

## Changing the picture part way down

Here is one layer, scrolled twice in every picture. The first three rows stay still while the rest slides:

<<< samples/assembly/split.asm

::emulator
---
sample: "assembly/split"
caption: "Press a key to set the waves moving, and another to stop. The title is in the same layer, and never moves."
---
::

**The interrupt comes three lines early.** The part that moves starts at line 24, and a change shows two lines after it is made,
so it has to be made by the end of line 22. The handler asks for line 21, which gives it two lines, 128 cycles. It takes about 50.

**There is a blank row at the join.** A key or a serial byte can keep the 65C02 busy as the line goes by, and then the change
comes a line or two late. Put the join where that doesn't show: in an empty row, or along a solid bar.

**The end of the picture puts it back.** The next picture starts with the scroll at 0, so the title is still.

The same thing works for the palette, the backdrop, a layer's tables or which layers are on. Each interrupt costs about 50 cycles
before it does anything, so a handful in a picture is fine and one every line is not.

## How long a line takes

::::details{title="What the card does with its 64 microseconds"}
The card has two processors, running at 352 MHz, and as long as one line lasts to draw the next. That is 22,371 of its
cycles. It shares each line between the two, because the fullest line there can be is too much for one:

::diagram{name="picovdp-line" caption="Full, with two layers at 4 bits a pixel, which is the most work there is. The darker part of each bar is 16 × 16 sprites, and the lighter part is what it adds to draw them at twice the size and note which ones touch."}
::

As a share of the time there is:

<<< table picovdp-line

*Busy* is the hardest a 65C02 can push: a byte every two microseconds, which takes a 2 MHz machine doing nothing else.

This is why `SPRLIMIT` starts at 16. With 16 sprites on a line, everything fits, always. With 32 it fits unless the program is
also pouring data into the card as it draws.

A line that isn't ready in time shows the line above it again. Nothing else goes wrong: the count, the interrupts and the memory
carry on, and the next line has its own time.
::::

Next: [programs for the TMS9918A](/picovdp/tms9918a).
