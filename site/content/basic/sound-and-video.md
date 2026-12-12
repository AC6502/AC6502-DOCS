# Sound and Video

The ACE has a screen 40 characters wide and 24 rows deep, 16 colors, and three
voices of SID sound. Five statements reach all of it.

## Clearing and placing

```basic
10 CLS
20 LOCATE 5, 10
30 PRINT "OVER HERE"
```

`CLS` clears the screen and puts the cursor top left. `LOCATE row, column` moves
it: rows `0` to `23` down the screen, columns `0` to `39` across.

**Row first, then column.** Get them the wrong way around and you'll get
`?ILLEGAL QUANTITY ERROR` as soon as the column number goes past 23, which is at
least a quick way to find out.

## Color

`COLOR foreground, background` sets the colors for what you print next, each
from 0 to 15:

<<< table colors

<<< samples/basic/screen-text.bas

Every character keeps the colors it was printed in, so changing `COLOR`
leaves what is already on the screen alone — it's a paint color, not a light
the whole screen sits under. `CLS` fills the whole screen with the current
pair, which is how you change the color of everything at once.

## Sound

`SOUND voice, frequency, duration` plays a note:

- **voice** — 1, 2 or 3. Three notes can be playing at once.
- **frequency** — in hertz. Middle C is 262.
- **duration** — in hundredths of a second, so `SOUND 1, 262, 50` is half a
  second.

`VOL n` sets the overall volume, 0 to 15. It starts at zero, so **a program that
makes no noise is usually a program that forgot `VOL`.**

<<< samples/basic/scale.bas

`SOUND` waits for the note to finish before the program carries on. That makes
tunes easy and means you can't play a note *while* something else happens from
BASIC — for that you need machine code.

## The notes

Multiply or divide by two to change octave:

| | | | | | | |
|---|---|---|---|---|---|---|
| C | D | E | F | G | A | B |
| 262 | 294 | 330 | 349 | 392 | 440 | 494 |

## Both at once

<<< samples/basic/color-loop.bas

Fifteen colors and fifteen rising notes, in one loop. The `"  "` on the end of
line 50 is there to wipe the tail of the previous, longer number — a trick worth
remembering, because nothing erases itself.

::screen
---
src: "/images/screens/colors.png"
alt: "A black screen with the words COLOR 15 in white in the middle, and OK below to the left."
caption: "Where the loop leaves you: the last of its fifteen colors, on the black background it set on the way past. Each of the other fourteen was on screen for a fifteenth of the time."
---
::

## Animation

Nothing on this screen moves on its own. You draw the thing, wait, draw a space
over it, and draw it one column along:

<<< samples/basic/bouncing-ball.bas

That's the whole of two-dimensional animation on a text screen. `PAUSE 3` is
what stops it being a blur — `PAUSE` counts in hundredths of a second, same as
`SOUND`.

:::tip{title="Making it smoother"}
The `O` flickers a little because it's erased before it's redrawn. Draw the new
position first and erase the old one second and it steadies up considerably.
:::

## What you can't draw

`PRINT` on the ACE's screen shows the ordinary printable characters — letters,
digits, punctuation. Character codes above 126 don't appear, so the box-drawing
and block characters in the machine's character set aren't reachable this way.
Build pictures out of `*`, `#`, `.` and `O`, the way the arcade did for years
before anyone had a sprite — or put the character on the screen yourself, with
`VPOKE`. After a `CLS`, the screen's top row is addresses 0 to 39 of the video
card's memory, so `VPOKE 0, 201` puts the corner of a double-lined box in the
top left. [Graphics](/basic/graphics) is the chapter about that memory.

Next: [the graphics screens, with tiles and sprites](/basic/graphics).
