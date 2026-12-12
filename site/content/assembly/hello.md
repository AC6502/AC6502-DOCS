# Hello World

Twelve lines, of which four are the program.

<<< samples/assembly/hello.asm

Or run the assembled program right here:

::emulator
---
sample: "assembly/hello"
caption: "Six instructions, three of them a Kernal call, and a machine that says hello."
---
::

Assemble it, load it, run it:

```sh
cl65 -t none -C 6502.cfg -o hello.prg hello.asm
6502 run hello.prg
```

```basic
LOAD "HELLO.PRG"
RUN
```

```output
HELLO FROM ASSEMBLY

OK
```

## What each part is

**`.setcpu "65C02"`** tells the assembler which processor it is writing for, so
that `bra` and `stz` are allowed.

**`.include "6502-VDP.inc"`** brings in every Kernal routine, hardware register
and useful constant by name. With BIOS 1.x it is `6502.inc`, and nothing else here changes. It comes with the
[program template](/crossdev/templates), and it is why the program says
`jsr PrintStr` instead of `jsr $A090`.

**`.segment "CODE"`** says where this goes. The linker configuration puts
`CODE` at `$0800`, which is where a program is loaded.

**The twelve mysterious bytes** are a tokenized BASIC line — `10 SYS 2060` —
sitting at the very front of the file. `LOAD` brings the whole thing into
memory at `$0800`; `RUN` runs the one BASIC line it finds there; `SYS 2060`
jumps to `$080C`, the byte immediately after the stub. That is your entry
point, and it is why a machine-code program is started with a BASIC command.

**`Start`** is the code. A pointer to some text, in A and Y, then a call.

**`rts`** returns to BASIC, which prints `OK` and waits for you again.

## The string

```asm
Message:
  .byte "HELLO FROM ASSEMBLY", CHAR_CR, CHAR_LF, $00
```

`PrintStr` prints until it hits a zero, so every string ends with one. `CHAR_CR`
and `CHAR_LF` are the carriage return and line feed that move the cursor down
and back — the same pair a terminal wants, and what BASIC's `PRINT` sends at
the end of a line. Leave them out and the next thing printed continues on the
same line, which is sometimes exactly what you want.

## Where it went

The machine was fully awake before your first instruction ran. The Kernal
probed and started every card, chose a console and turned interrupts on, and
BASIC printed its header, which is what brought the screen up in text mode. You
inherit all of it: the keyboard is live, the console is ready, the clock is
ticking.

That is why this program is four lines and not four hundred.

:::tip{title="It runs on both consoles"}
`Chrout`, and so `PrintStr`, sends output wherever this machine's console goes
— the screen if there is a video card, the serial port if there isn't. The same
file prints on a machine with a screen and on one with no video card driven
down a cable, with nothing changed and nothing detected by you.
:::

## Now change it

Print your own name. Then print it twenty times, by wrapping the two lines in a
loop:

```asm
  ldx #20
Again:
  phx
  lda #<Message
  ldy #>Message
  jsr PrintStr
  plx
  dex
  bne Again
  rts
```

`PrintStr` keeps X for you, so the `phx`/`plx` pair here is belt and braces —
but getting into the habit of pushing what you care about is cheaper than
finding out the hard way which routine borrows which register.

Next: [console input and output](/assembly/console) properly.
