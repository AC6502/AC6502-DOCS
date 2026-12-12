# Serial and a Terminal

::machine{name="ace"}
The DB-9 socket turns any laptop into a second way in to the ACE. You don't need it, because the ACE has its own keyboard
and screen, but there are a few things it makes much easier.
::

::machine{name="cob"}
A **Serial Card** turns any laptop into a screen and a keyboard for the COB. With no video card it is all the COB needs, and
with one it is a second way in that makes a few things much easier.
::

::machine{name="dev"}
The USB cable that powers the DEV also connects your computer to its serial port. There is no other cable to buy.
::

::machine{name="kim"}
A serial cable gives the KIM a screen and a keyboard: your computer's. It is how you use BASIC, and it makes the KC Monitor
quicker, because you can paste a program in.
::

::machine{name="vcs"}
A VCS has no serial port, and doesn't need one to play or to run BASIC. To add one, put the COB's **Serial Card** on a
Backplane joined to the VCS's bus. The rest of this page is for a VCS that has one.
::

## Why you'd bother

- **Copy and paste.** Paste a program listing straight in instead of typing it.
- **Scrollback.** Look at what went past.
- **Saving to a real file** on your computer, so listings can live in a folder
  or in version control.
- **Moving programs.** Send a program from your computer, or bring one back.

## Setting it up

:::machine{name="ace"}
You need a USB-to-serial adapter, and a **null-modem** cable or adapter between it and the ACE. A straight-through cable
doesn't work, because the ACE is wired the same way a PC is.
:::

:::machine{name="cob vcs"}
You need a USB-to-serial adapter and a cable, and the cable depends on the card:

- **The Serial Card** takes a **straight-through** cable.
- **The Serial Card Pro** takes a **null-modem** cable.
:::

:::machine{name="kim"}
You need a USB-to-serial adapter, and a **straight-through** cable to the KIM's DB-9 port.
:::

:::machine{name="dev"}
Your computer sees three serial ports on the DEV's USB cable. The **second** is the machine's own, and this page is about
that one. The first is a menu for the DEV itself, and the third is for programs that control it.
:::

In a terminal program, set:

**19200 baud, 8 data bits, no parity, 1 stop bit** — usually written `8-N-1`.

Any terminal program will do: `screen` or `minicom` on Linux and macOS, PuTTY
or CoolTerm on Windows. On a Mac, `screen /dev/tty.usbserial-XXXX 19200` and
you're in.

:::::machine{name="kim"}
Press the reset button, and the splash appears in the terminal, as it does on the display.

## The KC Monitor in a terminal

With `KIM ENABLE` on `KIM`, the terminal and the keypad both work, at the same time and on the same memory. <kbd>Esc</kbd>
in either one starts both. The terminal then shows a `>`, and waits for a command:

| Type | What it does |
|---|---|
| `0800` | Shows the byte at `$0800` |
| `0800.0810` | Shows the bytes from `$0800` to `$0810` |
| `0800: A9 41 60` | Puts bytes into memory, starting at `$0800` |
| `0800 R` | Runs the program at `$0800`. When it ends with `RTS`, you get the `>` back |

These are the commands of **Wozmon**, which Steve Wozniak wrote for the Apple I.

So a program on a card, or one you have assembled, can be pasted in as lines of `0800: …` and run. Press <kbd>Esc</kbd>
first, and wait for the `>`: what you send before that is thrown away. For anything longer than a few lines, turn on
[hardware flow control](#writing-listings-on-your-computer) in the terminal.

Leave `$0000` to `$04FF` alone. The monitor keeps its own notes there, and if you write over them the KIM may stop
answering. The reset button puts that right.

## BASIC in a terminal

Switch off, set `KIM ENABLE` to `BASIC`, and switch on. The whole of [Programming in BASIC](/basic) works in the terminal.
Without a video card, the statements that draw on a screen do nothing.

The rest of this page is about BASIC.
:::::

::machine{not="kim"}
With a video card, BASIC stays on the screen. What you type in the terminal reaches it, and the answers appear on the
machine's own display. Type `PRINT 2+2` in the terminal and watch it land. To have the answers in the terminal too, turn on
[the serial mirror](#the-serial-mirror).

With no video card, press reset, and everything appears in the terminal: the header, the prompt and the whole session.
::

:::tip{title="Esc versus your terminal"}
Some terminal programs swallow <kbd>Esc</kbd> for their own menus. If pressing
it doesn't stop a running program, use <kbd>Ctrl</kbd>+<kbd>C</kbd> instead —
it does the same job. See [The keyboard](/using/keyboard).
:::

::machine{not="kim"}
The machine's own keyboard goes on working too. Both feed the same BASIC.
::

## The serial mirror

With a video card fitted, BASIC answers on the screen, so a terminal can type
to it but can't see what it says back. One `POKE` changes that:

```basic
POKE 774,2
```

From then on, everything the console prints on the screen goes down the serial
line as well, and the `OK` after the `POKE` is the first thing to arrive in the
terminal. `POKE 774,0` turns it off again, and so does every boot: reset and
power-on both leave it off. A program that should always report to a terminal
turns it on in its first lines:

<<< samples/basic/mirror.bas

The table appears on the screen, and the terminal shows the same lines, with
the `OK` after them:

```output
SEVEN TIMES TABLE
 1 X 7 = 7
 2 X 7 = 14
 3 X 7 = 21
 4 X 7 = 28
 5 X 7 = 35

OK
```

The terminal gets a copy of everything the console prints: what `PRINT` and
`LIST` print, error messages, the `OK` prompt, the echo of every line typed
at the keyboard or in the terminal, and Wozmon. It
does not get what is drawn without printing: `CLS`, `LOCATE` and `COLOR`
reach the screen and nothing else. So the terminal
holds a record of what was printed, not a picture of the screen. Text that
`LOCATE` placed in the middle of the screen arrives in the terminal straight
after whatever was printed before it.

The `POKE` does nothing on a machine with no video card, where the terminal is
the console already, or on one with no serial card. It needs BIOS 2.2 or 1.8, or
newer; an older BIOS ignores the `POKE`.

**It slows a program that does nothing but print.** At 19200 baud each
character takes about half a millisecond to go down the cable, so with the
mirror on the console prints at most about 1,900 characters a second.

::bios{v="2"}
BASIC printing whole lines to the screen alone manages about 3,300 a second, so a loop that only prints runs about 1.7
times slower. A program that prints a line now and then between other work hardly notices.
::

::bios{v="1"}
BASIC printing to the screen alone manages about 880 a second, which is less than that, so you won't notice the
difference.
::

**A terminal that stops the line never stops the screen.** A terminal holding
the machine off with flow control, or a serial card wired to take its CTS from a
cable with nothing at the other end, stops the serial chip sending. If the chip
hasn't taken a character after about 7.6 milliseconds, the mirror drops that
character and carries on with the screen. While the line stays stopped, each
character after it gets one try and is dropped if the line is still stopped,
so the screen keeps its speed. The terminal misses those characters; the screen
has all of them. The mirror also drops characters while a paste is filling
BASIC's input buffer, so the paste still arrives whole.

**A file transfer keeps it.** `LOAD` and `SAVE` over the
cable use the serial line for the transfer, and put the mirror back as it was
when the transfer ends.

## Moving files over the cable

`LOAD` and `SAVE` with no filename don't touch the memory card at all. They
transfer over the serial line instead, using **XModem** — the file transfer
protocol every terminal program has had since the 1980s.

To send a program **to** the machine, type:

```output
LOAD
XMODEM RX READY
```

The machine is now waiting. In your terminal program, start an XModem send and
pick the file. It arrives, and you're back at `OK` with the program loaded.

To bring one **back**, type `SAVE` with no filename instead. You'll get
`XMODEM TX READY`, and you start an XModem *receive* in your terminal.

Either way you've got about a minute to get the transfer started before the
machine gives up and hands you the prompt back. If that happens, nothing is
harmed — just type the command again.

::diagram
---
name: "xmodem"
caption: "The receiver starts it, and every block is answered. That is why nothing happens until both ends are ready — and why a bad cable shows up as a transfer that never begins rather than a file that arrives wrong."
---
::

## Writing listings on your computer

Once you've got a terminal, the comfortable way to work on anything longer than
a screenful is to write it in a text editor on your computer and paste it in.
Type it as plain text with the line numbers in place, select all, paste. BASIC
reads it exactly as if you'd typed it — and it's a good deal faster than
typing forty lines by hand.

:::warning{title="Turn on hardware flow control"}
A paste arrives faster than BASIC can store the lines, so the machine tells the
other end to wait: when the characters it hasn't read yet fill most of its
buffer, it raises the serial port's RTS line, and lowers it again once it has
caught up. A terminal set to **RTS/CTS** (hardware) flow control pauses on that
signal, and a long paste arrives whole. With flow control off, a long paste
quietly loses lines. The [emulator](/using/emulator) can't be that terminal:
a serial port it opens is wired to the *emulated* machine, so a real one on the
other end is talking to a second computer, not to you.
:::

The [emulator](/using/emulator) has a paste button that does the same job
without any cable at all.

For anything bigger, [`bastok`](https://github.com/AC6502/AC6502-BASTOK) converts a
text listing into the compact form `LOAD` expects, so it transfers in a moment
rather than a line at a time.
