# Your First Ten Minutes

::machine{name="vcs"}
Take the cartridge out, with the power off, and plug a keyboard in. Switch on, and the VCS starts BASIC.
::

::machine{not="kim"}
You're at the `OK` prompt. Everything below gets typed there, one line at a
time, <kbd>Enter</kbd> after each. Nothing to install, nothing to load.

Or use this one. Everything in this chapter works on it exactly as it does on
the board.
::

:::machine{not="kim"}
::emulator
---
caption: "Type into this and it does the same thing the real machine does. Click it first so the keys come here."
---
::
:::

:::::machine{name="kim"}
The display says `--ESC TO START--`. Press <kbd>ESC</kbd>, and write a program: nine bytes that add two numbers.

You can do it here, too:

::kim{panels="lcd,keys" label="Start the KIM" caption="Click the pad once. Your own keyboard works its keys as well."}
::

## The program

This is what the processor will do. You don't have to understand it yet.

| Address | Bytes | What it says |
|---|---|---|
| `$0800` | `A9 02` | Take the number 2 |
| `$0802` | `18` | Get ready to add |
| `$0803` | `69 03` | Add 3 |
| `$0805` | `8D 10 08` | Store the answer at `$0810` |
| `$0808` | `60` | Go back to the monitor |

Every byte is two hex digits, which is two keys.

## Key it in

1. Key <kbd>0</kbd> <kbd>8</kbd> <kbd>0</kbd> <kbd>0</kbd>. The display moves to `$0800`, where programs go.
2. Press <kbd>INS</kbd>, to change memory instead of moving around it.
3. Key <kbd>A</kbd> <kbd>9</kbd>, then <kbd>►</kbd> to move to the next address.
4. Go on the same way: `02` <kbd>►</kbd> `18` <kbd>►</kbd> `69` <kbd>►</kbd> `03` <kbd>►</kbd> `8D` <kbd>►</kbd> `10`
   <kbd>►</kbd> `08` <kbd>►</kbd> `60`.

The display now says this:

::lcd{top="---$0808: $60---" bottom="------INS-------"}
::

Made a mistake? Press <kbd>◄</kbd> until you're back at it, and key the byte again.

## Run it

1. Press <kbd>INS</kbd> again, to stop changing memory.
2. Key <kbd>0</kbd> <kbd>8</kbd> <kbd>0</kbd> <kbd>0</kbd>, to go back to the start.
3. Press <kbd>▲</kbd>.

Nothing seems to happen. The program has run already: it takes sixteen millionths of a second. Its answer is at `$0810`, so key
<kbd>0</kbd> <kbd>8</kbd> <kbd>1</kbd> <kbd>0</kbd> and look:

::lcd{top="---$0810: $05---" bottom="----------------"}
::

Two and three is five.

## Change it

The 3 is the byte at `$0804`, and the 2 is at `$0801`. Go to `$0801`, press <kbd>INS</kbd>, and key <kbd>2</kbd>
<kbd>5</kbd>. Press <kbd>INS</kbd>, go back to `$0800`, and press <kbd>▲</kbd>. Now `$0810` says this:

::lcd{top="---$0810: $28---" bottom="----------------"}
::

Everything here is in hexadecimal, so `$25` and `$03` make `$28`.

## Stopping a runaway program

Now the important one. Key these three bytes in at `$0800`: `4C 00 08`. They tell the processor to jump to `$0800`, where
it finds the same jump again, for ever.

Run it with <kbd>▲</kbd>. Try the keys, and nothing changes: the program has the processor, and it isn't giving it back.

**Press <kbd>ESC</kbd>.** The program stops and you are back in the monitor. Your program is still there. <kbd>ESC</kbd> is
how you get out of anything.

## Ten minutes, done

You have written a machine-code program, run it, changed it, and stopped one that wouldn't stop. That is how every
computer was programmed once.

Where next:

- [The Keypad](/using/keyboard): what every key does.
- [Build a circuit](/the-machine#build-a-circuit): eight LEDs, and two programs to light them.
- [Programming in Assembly](/assembly): what those bytes mean, and the rest of them.
- [BASIC, from a terminal](/first-power-on#basic-from-a-terminal): the other way to program a KIM.
:::::

:::::::machine{not="kim"}
## Doing math

Type a line starting with `PRINT` and BASIC works it out and shows you:

```output
PRINT 12 * 12
 144

OK
```

```output
PRINT 10 / 3
 3.33333333

OK
```

Use `*` for multiply and `/` for divide — there are no `×` or `÷` keys.
Parentheses work the way you'd hope, and so does the usual precedence:

```output
PRINT 2 + 2 * 3
 8

OK
```

:::tip{title="That leading space"}
`144` came back as ` 144`, with a space in front. BASIC always leaves room for
a minus sign, so positive numbers look indented and negative ones line up
underneath them. It's not a bug and you'll stop noticing it in about a day.
:::

## Remembering things

A **variable** is a name that holds a value. Names are a single letter, and a
letter with a `$` after it holds text instead of a number:

```output
A = 5
PRINT A * A
 25

OK
```

```output
N$ = "ADA"
PRINT "HELLO, "; N$
HELLO, ADA

OK
```

The `;` glues the two pieces together with nothing in between. Use `,` instead
and BASIC spaces them out into columns.

## Your first program

So far every line has run the moment you pressed Enter. Put a **line number**
in front and BASIC stores the line instead of running it:

<<< samples/basic/hello-name.bas

Type those four lines. Nothing appears to happen — that's right, the program is
being remembered, not run. Now type `RUN`:

```output
RUN
WHAT IS YOUR NAME? ADA
HELLO, ADA
WELCOME TO THE AC6502.

OK
```

Line 10 asks the question. The `;` on the end of it keeps the cursor on the
same line, which is why the `?` from `INPUT` lands right after it. Line 20
waits for you to type something and puts it in `N$`. Lines 30 and 40 say hello.

The numbers are how BASIC knows what order to run things in — and they go up in
tens so you've got room to slip a line in later. `RUN` it again; it does the
same thing, every time.

::screen
---
src: "/images/screens/first-program.png"
alt: "A screen showing a session: PRINT 12 * 12 answered with 144, A = 5, PRINT A * A answered with 25, then the four-line program typed in, RUN, and the machine asking for a name and saying hello."
caption: "Everything so far, on one screen. The four lines with numbers in front were stored; everything above them ran as it was typed."
---
::

## `LIST`, `RUN`, `NEW`

Three commands you'll use constantly:

- **`LIST`** shows you the program you've got.
- **`RUN`** runs it from the top.
- **`NEW`** throws it away and starts fresh. There's no undo, so `LIST` first
  if you're not sure.

```output
LIST
10 PRINT "WHAT IS YOUR NAME";
20 INPUT N$
30 PRINT "HELLO, "; N$
40 PRINT "WELCOME TO THE AC6502."

OK
```

To change a line, just type it again with the same number — the new one
replaces the old. To delete a line, type its number on its own.

## Making it repeat

`NEW`, then type this one in:

<<< samples/basic/times-table.bas

```output
RUN
THE SEVEN TIMES TABLE
 1 X 7 = 7
 2 X 7 = 14
 3 X 7 = 21
 4 X 7 = 28
 5 X 7 = 35
 6 X 7 = 42
 7 X 7 = 49
 8 X 7 = 56
 9 X 7 = 63
 10 X 7 = 70
 11 X 7 = 77
 12 X 7 = 84

OK
```

`FOR N = 1 TO 12` and `NEXT N` are a loop: everything between them happens
twelve times, with `N` counting up as it goes. Change the `7` in line 30 to
whatever you like and `RUN` it again.

## Stopping a runaway program

Now the important one. Type:

<<< samples/basic/goto-loop.bas

`GOTO 10` sends BASIC back to line 10, which prints, which sends it back to
line 10, forever. `RUN` it and watch `HELLO` fill the screen and keep going.

**Press <kbd>Esc</kbd>.**

```output
HELLO
HELLO
HELLO
...
BREAK IN 10

OK
```

That's your prompt back. `BREAK IN 10` just names the line it was on when you
interrupted it.

<kbd>Esc</kbd> is the one to remember — it's how you get out of anything.
Nothing is lost: `LIST` shows the program is still there, and `CONT` picks it
up again where it stopped.

:::tip{title="Ctrl+C works too"}
<kbd>Ctrl</kbd>+<kbd>C</kbd> does exactly the same thing, which is handy if
you're driving the machine from a terminal program where <kbd>Esc</kbd> means
something to the terminal itself.
:::

## Ten minutes, done

You've done math, stored a value, written a program, made it loop, and stopped
it. That's most of what programming is.

Where next:

- [Sound and video](/using/sound-and-video) — make it play a tune and draw on
  the screen.
- [The keyboard](/using/keyboard) — the rest of the keys that do something.
:::::::

::machine{not="kim vcs"}
- [Storage](/using/storage) — save that program so it's still there tomorrow.
::
