# Sound and Video

::machine{name="ace dev vcs"}
The {{ name }} has three voices of SID sound, and a screen of 40 columns by 24 rows in color. Here is how to use both from
BASIC.
::

::machine{name="cob"}
With a Sound Card the COB has three voices of SID sound. With a video card it has a screen of 40 columns by 24 rows, in
color. Here is how to use both from BASIC.
::

::machine{name="kim"}
The KIM has neither: its display is the two-line one, and it makes no sound. Add a **Sound Card** and a **VGA Card** from
the COB, on [a Backplane](/the-machine#add-to-it), and set `KIM ENABLE` to `BASIC`. Then it has three voices and a color
screen, and this is how to use them from BASIC.

Without the cards, `SOUND` and `VOL` do nothing, and so do `CLS`, `LOCATE` and `COLOR`. A program that uses them still runs.
::

## Making a noise

Two statements. `VOL` sets the volume, 0 to 15. `SOUND` plays a note:

```basic
VOL 15
SOUND 1, 440, 50
```

`SOUND voice, frequency, length` — the voice is 1, 2 or 3 (there are three, and
they're independent), the frequency is in hertz, and the length is in
hundredths of a second. So that line plays a concert A for half a second.
(On a machine running at 2 MHz it's a quarter of a second, and an octave higher.)
`SOUND` waits for the note to finish before the program moves on.

Here's a scale:

<<< samples/basic/scale.bas

```output
RUN
NOTE 1
NOTE 2
NOTE 3
NOTE 4
NOTE 5
NOTE 6
NOTE 7
NOTE 8

OK
```

`DATA` holds the eight frequencies; `READ` takes the next one each time through
the loop. Change the numbers and you change the tune.

:::tip{title="Some useful frequencies"}
Middle C is 262. Each octave up doubles the number, so the C above is 523 and
the one below is 131. The notes in between, going up from middle C: 262, 294,
330, 349, 392, 440, 494, 523.
:::

:::details{title="What's actually making the sound"}
An ARMSID — a modern part that takes the place of a MOS 6581, the chip that gave
the Commodore 64 its distinctive voice. Three oscillators, four waveforms each,
proper envelopes and a filter. `SOUND` and `VOL` only scratch it; the whole
register set is available to assembly programs and to `POKE`.
:::

## Drawing on the screen

The screen is **40 columns by 24 rows** of characters, in any of **16
colors**. Three statements:

- **`CLS`** clears it.
- **`LOCATE row, column`** moves the cursor.
- **`COLOR foreground, background`** sets the colors, each a number from 0 to 15.

::bios{v="2"}
`COLOR` sets the colors of what you print next. What is already on the screen keeps its own, and `CLS` fills the whole
screen with the new pair.

The border around the text follows the background. Give `COLOR` a third number, and the border keeps that color until you
change it.
::

::bios{v="1"}
`COLOR` sets the colors of the whole screen: every character on it changes, and not only what you print next. The border
follows the background.
::

These are the sixteen:

<<< table colors

<<< samples/basic/screen-text.bas

`RUN` that and you get a line of text in the middle of an empty screen, dark on
light.

::screen
---
src: "/images/screens/screen-text.png"
alt: "A mostly empty screen with HELLO FROM THE AC6502 printed in the middle, and OK on the left below it."
caption: "Three lines of BASIC, and the words land where you put them."
---
::

## Both at once

Sound and screen together, which is where things start to feel like a computer
from 1983:

<<< samples/basic/color-loop.bas

Fifteen colors, fifteen notes, one loop. Line 40 puts the cursor back in the
same place every time through, so the word stays put and only its color changes.

::machine{not="kim"}
Press <kbd>Esc</kbd> if you've heard enough.
::

::emulator
---
sample: "basic/color-loop"
sound: true
caption: "Fifteen colors and fifteen notes. Click it once for the sound as well as the picture."
---
::

:::details{title="The character set"}
The screen draws with CP437 — the character set from the original IBM PC. As well
as letters and numbers there are box-drawing characters, arrows, card suits and
shaded blocks in the upper half of the set, which between them are enough to
build a surprisingly good-looking game.

You can't reach them from `PRINT`, though. The screen takes ordinary printable
characters and a couple of control codes (a new line, a bell) and quietly drops
everything else, so `PRINT CHR$(219)` prints nothing at all. Drawing with the
box characters means going through the Kernal's raw output routine, which is an
assembly-language job rather than a BASIC one.
:::

## Next

- [Your first ten minutes](/first-ten-minutes) — if you skipped
  ahead and want the basics.

::machine{not="vcs kim"}
- [Storage](/using/storage) — keep the programs you write.
::
