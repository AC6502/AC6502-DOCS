# The Keyboard

Sixty-seven mechanical keys across the front of the board. Most of it is
exactly what you'd expect — letters type letters, <kbd>Enter</kbd> sends the
line. This chapter is the rest.

::photo
---
src: "/images/photos/ace-keyboard.jpg"
alt: "The ACE's keyboard: five rows of white and dark gray keycaps soldered to the board, with Esc, Insert, Delete and arrow keys down the right-hand side."
caption: "The keyboard of an ACE Board Rev 1.0, soldered to the board, so there is nothing to plug in and nothing to set up."
---
::

::diagram
---
name: "keyboard"
caption: "The same keys, drawn out. Where a cap has two legends, the upper one is what Shift gives you."
---
::

## Everything is in capitals

The ACE types in upper case, period. There is no lower case from the
keyboard — hold <kbd>Shift</kbd> and you get the symbol on a number key, but a
letter is a capital either way. <kbd>Caps Lock</kbd> has a real switch under it
like every other key, but the controller sends nothing when you press it —
there is no case for it to lock.

This suits BASIC, which wants its keywords in capitals anyway. Text in quotes
is stored exactly as you type it, so `PRINT "HELLO"` prints `HELLO` — and
there's no way to type `Hello` at the machine itself.

:::details{title="Lower case does exist"}
The character set has lower-case letters in it, and anything arriving over the
[serial port](/using/serial) can be mixed case, so a listing pasted in from a
laptop keeps whatever case it was written in. The keyboard is the limit here,
not BASIC.
:::

## Holding a key down

A key types once, when it goes down, however long you hold it. There is no
auto-repeat: to move the cursor ten places, press the arrow ten times, and to
rub out a word, press <kbd>Backspace</kbd> once for each letter.

A PS/2 keyboard plugged in instead of the built-in one does repeat. That
comes from the keyboard itself, which sends a held key again and again, and
the controller types each one.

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

:::tip{title="Nothing to press these keys on"}
These 67 keys exist on the screen as well. Every machine on this site
[draws the board's keyboard](/using/emulator#the-keyboard-on-the-screen) when the
device reading it hasn't got one, so the machine above is typed at with a finger
on a phone — and on a laptop the same button is the quickest way to find
<kbd>Fn</kbd> or <kbd>Ins</kbd> when the keyboard in front of you has neither.
:::

## Editing a line

There's no full-screen editor here. To change line 30, type line 30 again — the
new version replaces the old one. To delete it, type `30` on its own and press
<kbd>Enter</kbd>.

<kbd>Backspace</kbd> rubs out the last character while you're still typing a
line, before you press <kbd>Enter</kbd>.

## The reset button

It sits just above <kbd>Esc</kbd>, in the top-left corner of the keyboard,
where you can find it without looking.

Pressing it starts BASIC again from the top — but it **doesn't** wipe your
program. You get the header and the `OK` prompt back, and the program is still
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
memory properly and BASIC comes up from scratch, banner and all.

Neither one saves anything for you. If it matters, `SAVE` it first — see
[Storage](/using/storage).

## Ctrl, and the keys nothing listens for

Holding <kbd>Ctrl</kbd> sends a control code instead of a letter:
<kbd>Ctrl</kbd>+<kbd>A</kbd> through <kbd>Ctrl</kbd>+<kbd>Z</kbd> send codes 1
to 26, and <kbd>Ctrl</kbd>+<kbd>[</kbd> sends the same code as <kbd>Esc</kbd>.
Two of them do something at the prompt today —
<kbd>Ctrl</kbd>+<kbd>C</kbd> breaks, and <kbd>Ctrl</kbd>+<kbd>H</kbd> is
backspace. The rest arrive at your program as ordinary characters, for you to
do what you like with.

The **arrow keys**, <kbd>Ins</kbd> and <kbd>Del</kbd> each send a code too.
BASIC doesn't act on them — there's no cursor movement at the `OK` prompt — but
a program reading the keyboard directly can use them, and that's how you'd
build a menu or a game that reads the arrows.

<kbd>Caps Lock</kbd>, <kbd>Menu</kbd>, <kbd>Alt</kbd> and <kbd>Fn</kbd> go one
step further and send nothing at all. The controller sees the press and passes
no character on, so as far as anything typing is concerned they aren't there.

That's the firmware's choice, though, not the board's. All 67 switches are
wired into one 8 × 8 grid, and a program in assembly can ask the controller to
let go of that grid for a moment and read it itself. Do that and
<kbd>Caps Lock</kbd> and <kbd>Alt</kbd> are simply two more buttons — and you
can ask whether a key is *held* rather than waiting for it to be typed.
[The keyboard matrix](/reference/keyboard-matrix) is the grid;
[the keyboard and the sticks](/assembly/input) is the code.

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
sit on the board, and the ones worth remembering. The
**[Keyboard Matrix card](/cards/keyboard-matrix.html)** has the grid behind
them, for anyone wiring their own.
:::
