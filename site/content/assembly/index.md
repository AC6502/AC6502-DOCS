# Where to Start

BASIC is a good place to live. Assembly is where you go when you want the
machine to do something BASIC is too slow for, or too polite for: move a
hundred things on the screen at once, read a joystick between two scan lines,
take over the whole computer at power-on.

It is also, on this machine, not very far away. The processor has three
registers and a few dozen instructions. Everything the machine can do — screen,
sound, keyboard, sticks, files, clock, serial port — is already written, sitting
in the ROM, waiting behind a table of addresses that never move. Your program
calls those the same way BASIC does.

## What you need

- **An assembler.** [cc65](/crossdev/cc65), which the
  [cross-development section](/crossdev) sets up from scratch.
- **Somewhere to run it.** Any of the machines, or the emulator on your laptop.
  A program runs on any machine that has the parts it uses.
- **BASIC.** Not to write in — to load and start your program with, which is
  the easiest way to get machine code into a running machine.

If none of that is in place yet, go and do
[Starting from a template](/crossdev/templates) first. It takes about ten
minutes and hands you a working build.

## The order these are in

The first four chapters are the processor and the map: what the registers are,
how instructions reach memory, and what lives where. Read them once, then come
back when something surprises you.

[The Kernal](/assembly/kernal) is the chapter everything else leans on. It is
the machine's API — dozens of routines at fixed addresses that do the hard parts, and
the reason a twelve-line program can print on the screen.

After that the chapters are by job: putting characters on the screen, making a
noise, reading the sticks, saving a file. Each one has a program you can
assemble and run, and each program does something you would actually want.

The last few are the ones you reach for later — writing a cartridge, mixing
machine code into a BASIC program, using the banked memory, and the small habits
that make 65C02 code fast.

## The one rule

**Call the slot, not the implementation.** Every routine in the ROM has two
addresses: the one in the jump table at the bottom of the Kernal, and the one
the code actually sits at. The first never changes. The second moves whenever
the ROM is rebuilt. Use the names in the include file and this will never be your
problem.

## Which include file

The listings here say `.include "6502-VDP.inc"`, which is the one for BIOS 2.x and its video card. For BIOS 1.x, use
`6502.inc` in its place. The two give the same names to everything that both lines have, at the same addresses, so most of
these programs build either way and come out the same, byte for byte.

A tag, such as :bios-tag{v="2"}, marks a chapter or a section that is only for one of them.

## On a KIM

A KIM with its keypad in charge has the Kernal and not BASIC, so you start a program from
[the keypad or the terminal](/kim/using/keyboard) instead of with `RUN`. The KIM's monitor also takes over the keyboard
input. [AC6502-ASM](https://github.com/AC6502/AC6502-ASM) has an include file for it, `6502-KIM.inc`, which says what each Kernal
routine does on a KIM, and seventeen small programs written for one.

Start with [the 65C02](/assembly/65c02).
