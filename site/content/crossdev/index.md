# Cross-Development

Everything up to here happens at the machine: you type a line, press
<kbd>Enter</kbd>, and something happens. That is the best way to learn a
computer and a fine way to write a short program.

This half is for when you want more room. Cross-development means writing your
program on your own computer — in your own editor, under version control — and
building it into something the machine loads. It is how you write assembly. It is
how you write anything longer than a screenful. And it is how you get a program
to run and check itself while you are still typing.

## What you end up with

::bios{v="2"}
```sh
6502 run --vdp picovdp build/countdown.prg
```
::

::bios{v="1"}
```sh
6502 run --vdp tms9918a build/countdown.prg
```
::

A window opens, the machine boots, and your program runs. Take the window away
and the same build runs in your terminal, prints what it printed, and tells you
whether it worked:

::bios{v="2"}
```sh
printf 'RUN\r' | 6502 run --headless --vdp picovdp --exit-on 'LIFT OFF' --timeout 20s build/countdown.prg
```
::

::bios{v="1"}
```sh
printf '\rRUN\r' | 6502 run --headless --vdp tms9918a --exit-on 'LIFT OFF' --timeout 20s build/countdown.prg
```
::

That second form is the interesting one. It turns "does my program work" into a
question a script can answer, which is what makes a test suite possible.

::diagram
---
name: "toolchain"
caption: "One program, four ways to the machine. The chapters that follow take them one at a time."
---
::

## What you need

Three things, and two of them are already on your computer:

| | |
|---|---|
| **A text editor** | Whichever one you already use |
| **cc65** | The assembler and linker — [installing it](/crossdev/cc65) has one trap in it |
| **The `6502` command** | The emulator, driven from a terminal |

There is no AC6502 in that list. You can do every chapter here with nothing but a
laptop, and move to hardware when you are ready — that is
[a chapter of its own](/crossdev/to-hardware).

Everything works the same on macOS, Linux and Windows.

## Which BIOS you build for

The video card decides, and two things in this section follow from it:

| | BIOS 2.x | BIOS 1.x |
|---|---|---|
| The emulator | `--vdp picovdp` | `--vdp tms9918a` |
| The template's build | `make VDP=1` | `make` |
| The include file | `6502-VDP.inc` | `6502.inc` |

Most commands here say `--vdp picovdp`. For BIOS 1.x, say `--vdp tms9918a` in its place. And where a command types something in,
put a `\r` in front, to get past the start-up menu.

A KIM is built for with `6502-KIM.inc`, and has an emulator command of its own, `6502-kim`. Its programs are
[raw binaries](/crossdev/templates#the-raw-binary-template).

## The chapters

| Chapter | What you get out of it |
|---|---|
| [Why cross-develop](/crossdev/why) | What the loop looks like, and when to stay at the machine instead |
| [Installing cc65](/crossdev/cc65) | The assembler, and the one version trap in this ecosystem |
| [The tool belt](/crossdev/tools) | Six tools, what each is for, and how to check each one is installed |
| [Starting from a template](/crossdev/templates) | Three working projects to clone instead of building one |
| [The Makefile](/crossdev/makefile) | Every target, and how to add your own |
| [The linker config](/crossdev/linker) | Why a program starts at `$0800` and a cartridge at `$C000` |
| [Build, run, repeat](/crossdev/build-run-loop) | The loop itself, windowed and headless |
| [Debugging](/crossdev/debugging) | Breakpoints, registers, memory, and stepping through your own labels |
| [Testing your program](/crossdev/testing) | A suite that boots once and runs every case in a second |
| [Onto real hardware](/crossdev/to-hardware) | Memory card, serial cable, Wozmon paste, EEPROM |
| [BASIC from your editor](/crossdev/basic) | Write listings as text, keep them in version control |
| [Driving the machine from an agent](/crossdev/agents) | The machine as something a program can operate |

If you are here to write assembly, this section is the part that gets your
build working. What to write once it does — the 65C02 itself, and the Kernal
routines your program calls — is the assembly guide, and it comes next.
