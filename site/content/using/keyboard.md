# The Keyboard

::machine{name="ace"}
Sixty-seven mechanical keys across the front of the board. Most of it is exactly what you'd expect: letters type letters,
and <kbd>Enter</kbd> sends the line. This chapter is the rest.
::

::machine{name="cob"}
Sixty-seven mechanical keys in a case of their own. Most of it is exactly what you'd expect: letters type letters, and
<kbd>Enter</kbd> sends the line. This chapter is the rest.
::

::machine{name="dev"}
Any USB keyboard works, in the socket at the front of the DEV Board. Letters type letters, and <kbd>Enter</kbd> sends the
line. This chapter is how the machine uses the rest.
::

::machine{name="vcs"}
A VCS plays its cartridges without a keyboard. Plug one in to use BASIC: the COB's keyboard or a PS/2 one, as
[Setting Up](/setting-up) says. This chapter is what the keys do.
::

::machine{name="kim"}
Twenty-four keys run the whole machine. Sixteen are the hex digits. The other eight move you around the memory, change it,
and run what is there.
::

:::machine{name="ace"}
::photo
---
src: "/images/renders/ace-keyboard.webp"
alt: "The ACE's keyboard from above: five rows of white and dark gray keys, with Esc, Ins, Del and the arrow keys at the right, and the reset button above Esc."
caption: "The ACE's keyboard, soldered to the board. The reset button is just above Esc."
---
::
:::

:::machine{name="cob"}
::photo
---
src: "/images/renders/cob-keyboard.webp"
alt: "The Keyboard Helper from above: five rows of white and dark gray keys, with Esc, Ins, Del and the arrow keys at the right, and the connectors along the back edge."
caption: "The Keyboard Helper. Its cable and the two joysticks plug in along the back."
---
::
:::

:::machine{name="ace cob"}
::diagram
---
name: "keyboard"
caption: "The same keys, drawn out. Where a key has two legends, the upper one is what Shift gives you."
---
::
:::

:::::machine{name="kim"}
::photo
---
src: "/images/renders/kim-keypad.webp"
alt: "The KIM's keypad from above: white keys 0 to 9 and A to F, and dark gray ESC, INS, PGUP, PGDN, DEL and arrow keys."
caption: "The keypad. The white keys are the hex digits."
narrow: true
---
::

## What the keys do

The display always shows one address and the byte that is stored there:

::lcd{top="---$0800: $00---" bottom="----------------"}
::

| Key | What it does |
|---|---|
| `0` to `F` | Each digit you key moves into the address from the right. Key `0`, `9`, `0`, `0` and you're at `$0900` |
| `◄` and `►` | One address back, or forward |
| `PGUP` and `PGDN` | 256 addresses forward, or back |
| `INS` | Starts changing the byte, and stops again |
| `DEL` | Puts `$00` in the byte |
| `▲` | Runs the program that starts at this address |
| `ESC` | Stops a program that is running, and comes back here |

After <kbd>INS</kbd> the bottom line says `INS`, and the digits change the byte instead of the address:

::lcd{top="---$0800: $42---" bottom="------INS-------"}
::

Two digits make a byte. Press <kbd>►</kbd> for the next one.

## Key in a program

1. Key the address it starts at. `0800` is where programs go.
2. Press <kbd>INS</kbd>.
3. Key two digits, then <kbd>►</kbd>, for each byte.
4. Press <kbd>INS</kbd> again.
5. Key the first address again, and press <kbd>▲</kbd>.

[Your First Ten Minutes](/first-ten-minutes) goes through that with a nine-byte program. If you have the
[LED circuit](/the-machine#build-a-circuit), two more are on cards to print:
[Binary counter](/cards/archive/kim-led-binary-counter.html) and
[KITT scanner](/cards/archive/kim-led-kitt-scanner.html).

Try it here:

::kim
---
panels: "lcd,keys"
caption: "Click the pad once, and your own keyboard works its keys: the digits and letters, the arrows, Esc, Insert, Delete, Page Up and Page Down."
---
::

## How a program ends

<kbd>▲</kbd> runs your code as a subroutine. End it with `60`, which is `RTS`, and you come back to the monitor with
everything as it was. A program that doesn't end runs until you press <kbd>ESC</kbd>.

## Where a program can go

Use `$0800` to `$7FFF`. It is 30 KB, and nothing else uses it.

The monitor keeps its own notes below that, from `$0000` to `$04FF`. Writing over them stops the keypad, or the display, or
both. If that happens, press the reset button.

## Starting again

The **reset button** brings back `--ESC TO START--`. It keeps what is in memory, so your program is still there.

**Switching off** clears it. The KIM has no disk, so keep the bytes on paper, or [send them from your
computer](/using/serial) next time.

## From your own program

Each key has a number, and your program can read it. [The Keypad Map](/reference/keypad-map) has them all.

:::card-link
**[The keypad on one printable page](/cards/keypad-mapping.html)**, with every key's number.
:::
:::::

:::::::::machine{not="kim"}
## Everything is in capitals

Letters are always capitals. Hold <kbd>Shift</kbd> and you get the symbol on a number key, but a
letter is a capital either way. <kbd>Caps Lock</kbd> does nothing, because
there is no lower case for it to lock.

This suits BASIC, which wants its keywords in capitals anyway. Text in quotes
is stored exactly as you type it, so `PRINT "HELLO"` prints `HELLO` — and
there's no way to type `Hello` at the machine itself.

:::details{title="Lower case does exist"}
The character set has lower-case letters in it, and anything arriving over a
[serial port](/using/serial) can be mixed case, so a listing pasted in from a
laptop keeps whatever case it was written in. The keyboard is the limit here,
not BASIC.
:::

## Holding a key down

A key types once, when it goes down, however long you hold it. There is no
auto-repeat: to move the cursor ten places, press the arrow ten times, and to
rub out a word, press <kbd>Backspace</kbd> once for each letter.

::machine{not="dev"}
A PS/2 keyboard does repeat. That comes from the keyboard itself, which sends a
held key again and again, and the machine types each one.
::

## Stopping things

| Key | What it does |
|---|---|
| <kbd>Esc</kbd> | Stops a running program. **This is the one to remember.** |
| <kbd>Ctrl</kbd>+<kbd>C</kbd> | The same thing, for people used to typing it |
| Reset button | Restarts the machine — see below |

<kbd>Esc</kbd> is checked between every statement while a program runs, so it
works even from inside a tight loop. What you get back is:

```output
BREAK IN 30

OK
```

— the line number it happened to be on. Nothing is lost. `LIST` still shows
your program, and `CONT` starts it up again from where it stopped.

At the `OK` prompt, with nothing running, <kbd>Esc</kbd> does nothing. That's
deliberate: it means you can't accidentally break something while you're just
typing a line in.

It's worth pressing once before you need it. The machine below already has a
program in it that never stops on its own — a `GOTO` sending BASIC back to the
same line for ever. Click it, type `RUN`, let `HELLO` fill the screen, and then
press <kbd>Esc</kbd>.

::emulator
---
sample: "basic/goto-loop"
run: false
label: "A program that won't stop"
caption: "Loaded and waiting. Type RUN, watch it go, and take it back with Esc."
---
::

:::tip{title="On a phone"}
The machines in this guide
[draw a keyboard of their own](/using/emulator#the-keyboard-on-the-screen) when the
device you're reading on hasn't got one, so you can type with a finger. On a
laptop, the same button finds you <kbd>Ins</kbd> or <kbd>Fn</kbd> when the
keyboard in front of you has neither.
:::

## Editing a line

There's no full-screen editor here. To change line 30, type line 30 again — the
new version replaces the old one. To delete it, type `30` on its own and press
<kbd>Enter</kbd>.

<kbd>Backspace</kbd> rubs out the last character while you're still typing a
line, before you press <kbd>Enter</kbd>.

## The reset button

::machine{name="ace"}
It sits just above <kbd>Esc</kbd>, at the top right of the keyboard,
where you can find it without looking.
::

::machine{name="cob"}
It's on the Clock Card, or on the Backplane Pro if you have one of those instead.
::

::machine{name="dev"}
It's the one marked `Reset`, at the end of the row of four buttons on the DEV Board.
::

::machine{name="vcs"}
It's the white button at the left of the board.
::

Pressing it starts the machine again — but it **doesn't** wipe your
program. You get BASIC back, and the program is still
there:

```output
LIST
10 PRINT "STILL HERE"

OK
```

Its variables are cleared, the way `RUN` clears them, so a program picks up
from the beginning rather than from where it was. This is the button for getting
out of anything — a program stuck in machine code, a machine that has stopped
answering.

For a genuinely clean start, **switch the power off and on again**. That clears
memory properly and BASIC comes up from scratch.

::machine{not="vcs"}
Neither one saves anything for you. If it matters, `SAVE` it first — see
[Storage](/using/storage).
::

## Ctrl, and the keys nothing listens for

Holding <kbd>Ctrl</kbd> sends a control code instead of a letter:
<kbd>Ctrl</kbd>+<kbd>A</kbd> through <kbd>Ctrl</kbd>+<kbd>Z</kbd> send codes 1
to 26, and <kbd>Ctrl</kbd>+<kbd>[</kbd> sends the same code as <kbd>Esc</kbd>.
Two of them do something at the prompt —
<kbd>Ctrl</kbd>+<kbd>C</kbd> breaks, and <kbd>Ctrl</kbd>+<kbd>H</kbd> is
backspace. The rest arrive at your program as ordinary characters, for you to
do what you like with.

The **arrow keys**, <kbd>Ins</kbd> and <kbd>Del</kbd> each send a code too.
BASIC doesn't act on them — there's no cursor movement at the `OK` prompt — but
a program reading the keyboard directly can use them, and that's how you'd
build a menu or a game that reads the arrows.

<kbd>Caps Lock</kbd>, <kbd>Menu</kbd>, <kbd>Alt</kbd> and <kbd>Fn</kbd> go one
step further and send nothing at all. As far as anything typing is concerned
they aren't there.

::machine{not="dev"}
A program in assembly can still use them. All 67 switches of the AC6502's own keyboard are
wired into one 8 × 8 grid, and a program can ask the keyboard's controller to
let go of that grid for a moment and read it itself. Do that and
<kbd>Caps Lock</kbd> and <kbd>Alt</kbd> are simply two more buttons — and you
can ask whether a key is *held* rather than waiting for it to be typed.
[The keyboard matrix](/reference/keyboard-matrix) is the grid;
[the keyboard and the sticks](/assembly/input) is the code.
::

:::details{title="What `PRINT CHR$()` can and can't do"}
`PRINT CHR$(13)` gives you a new line, and `CHR$(7)` rings the bell. Beyond
those, the screen ignores what it's sent: control codes it doesn't recognize
are dropped, and so is anything above character 126 — so `PRINT CHR$(219)`
puts nothing on the screen, even though there is a solid block at that position
in the character set. Reaching the upper half of the character set means going
through the Kernal's raw output routine from assembly.
:::

[The character set](/reference/character-set) shows all 256 of them, and
which ones `PRINT` will pass.

:::card-link
**[Keyboard Layout card](/cards/keyboard-layout.html)** — the keys as they
sit, and the ones worth remembering. The
**[Keyboard Matrix card](/cards/keyboard-matrix.html)** has the grid behind
them, for anyone wiring their own.
:::
:::::::::
