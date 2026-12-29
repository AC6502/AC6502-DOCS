# First Power-On

::machine{name="kim"}
Switch it on. The two-line display lights up, and waits for a key. It needs nothing but the power.
::

::machine{name="ace cob dev"}
Switch it on. You hear a short beep, and the picture comes up.
::

::machine{name="vcs"}
Push a cartridge into the slot and switch on. The game starts by itself.
::

:::machine{name="kim"}
::lcd{top="KIM MONITOR v1.1" bottom="--ESC TO START--"}
::

Press <kbd>ESC</kbd>, the only key it takes. You're in the KC Monitor:

::lcd{top="---$0800: $00---" bottom="----------------"}
::

`$0800` is an address in memory, and `$00` is the byte that is stored there. Yours may hold a different byte. The
display looks the same with BIOS 2.x and 1.x, and the keypad works the same with either.

The KIM below starts cold, exactly as if you'd reached for the switch.

::kim{panels="lcd,keys" label="Switch it on" caption="Cold from the switch. Press ESC on its keypad."}
::

## Your first keys

- Key <kbd>0</kbd> <kbd>9</kbd> <kbd>0</kbd> <kbd>0</kbd>, and the display moves to the address `$0900`.
- <kbd>◄</kbd> and <kbd>►</kbd> step back and forward one address.
- <kbd>INS</kbd> switches to changing the byte: key <kbd>4</kbd> <kbd>2</kbd>, and it's `$42`. Press <kbd>INS</kbd> again
  to go back to moving around.

## If the display stays blank

- **The backlight is on, but there's no text:** turn the contrast trimmer beside the display, `VR1`, a little at a time.
- **There's still no text:** check the `KIM ENABLE` jumper. In its `BASIC` position, the keypad and the display do
  nothing.

## BASIC, from a terminal

This part needs a serial cable, and a terminal on your computer. You can leave it for another day. Switch off, set the
`KIM ENABLE` jumper to `BASIC`, and switch on. BASIC starts on the terminal.

### Which BIOS do you have?

The first line in the terminal says:

| The first line | BIOS |
|---|---|
| `AC6502 BIOS v2`, and a number after it | 2.x |
| `6502 BIOS v1`, and a number after it | 1.x |

Choose yours here, and the rest of this guide follows it:

::bios{v="2"}
```output
AC6502 BIOS v2.3
BASIC v2.0 30718 BYTES FREE
SER

OK
```

`SER` is the serial port. That line names the IO the KIM found, and the serial port is all that a KIM starts with. `OK` is
BASIC, ready for you.
::

::bios{v="1"}
```output
-- 6502 BIOS v1.9 --
ENTER=BASIC  ESC=MONITOR

6502 BASIC V2.0
30718 BYTES FREE

OK
```

Press <kbd>Enter</kbd>, or just wait, and you get BASIC. Press <kbd>Esc</kbd> and you get [the Monitor](/using/monitor), a
tool for looking at memory directly.
::

To use the keypad again, switch off and set the jumper back to `KIM`.

Now go on to [Your First Ten Minutes](/first-ten-minutes), and write a program.
:::

:::machine{name="vcs"}
::emulator
---
cart: https://raw.githubusercontent.com/acwright/WIZARDSLAB/main/AC6502/WizardsLab.crt
label: Switch it on
caption: Wizards Lab, a game on a cartridge. Click it once to give it the keyboard, and press Space to start.
---
::

To change cartridges, switch off first. Then take one out, push the other in, and switch on again.

## With no cartridge

The VCS boots to BASIC instead. You need [a keyboard](/setting-up#a-keyboard-for-basic) to use it. Switch on, and you hear a
short beep, and the picture comes up.
:::

:::::machine{not="kim"}
## Which BIOS do you have?

The first thing on the screen says:

| What you see | BIOS |
|---|---|
| The AC6502 logo, with `AC6502 BIOS v2` and a number under it | 2.x |
| Two lines in the middle: `6502 BIOS v1` and a number, then `ENTER=BASIC  ESC=MONITOR` | 1.x |

Choose yours here, and the rest of this guide follows it:

::::bios{v="2"}
:::screen
---
src: /images/screens/boot-header.png
alt: A screen showing the AC6502 logo, then AC6502 BIOS v2.3, BASIC v2.0 30718 BYTES FREE, the list of IO, and OK with the cursor under it.
caption: The logo, the version, the IO it found, and the prompt.
---
:::

That's BASIC, ready for you. A cursor blinks where the next thing you type will go. There's no menu to wait through and
nothing to press first.
::::

::::bios{v="1"}
:::screen
---
src: /images/screens/boot-splash-1.9.png
alt: "Two centered lines: 6502 BIOS v1.9, and ENTER=BASIC ESC=MONITOR."
caption: You have about five seconds to choose.
---
:::

Press <kbd>Enter</kbd>, or just wait, and you get **BASIC**. This is what you want, nearly always:

```output
6502 BASIC V2.0
30718 BYTES FREE

OK
```

Press <kbd>Esc</kbd> and you get the **Monitor** instead, a tool for looking at memory directly. It has
[a page of its own](/using/monitor), and you lose nothing by leaving it for another day.
::::

The machine below starts cold, exactly as if you'd reached for the switch. Click it before you type, or your keys go
to this page instead.

::emulator{label="Switch it on" caption="Cold from the switch."}
::
:::::

::::::machine{not="kim"}
## The IO it found

**IO** is everything the processor works with besides its own memory and the ROM: the clock, the disk, the sound and so on. The
{{ name }} looks for each part as it starts, and uses the ones that answer.

:::::bios{v="2"}
The last line of the header names what it found, such as `RAM RTC CF SER VIA SID VDP`:

| Name | What it found |
|---|---|
| `RAM` | The extra banked RAM |
| `RTC` | The clock, and the memory that survives the power going off |
| `CF` | The disk |
| `SER` | The serial port |
| `VIA` | The chip behind the joysticks and the keyboard |
| `SID` | The sound chip |
| `VDP` | The video card |

::machine{name="ace"}
An ACE has all seven. A name that's missing is a part the machine couldn't find.
::

::machine{name="dev"}
A DEV has all seven: five of them inside the Teensy, and the `SID` and `VDP` on the Backplane.
::

::machine{name="cob"}
A COB names the ones whose cards you fitted. If a card is in and its name is missing, the machine couldn't find it.
::

::machine{name="vcs"}
A VCS has the last three: `VIA SID VDP`. It has no disk, no clock and no serial port.
::
:::::

:::::bios{v="1"}
It doesn't show you a list. Type `MEM` to ask: it answers with a number, and
[When Something's Wrong](/troubleshooting#asking-the-machine-what-it-found) says what the number means.
:::::

## What it does before the prompt

::diagram{name="boot-flow" caption="Switch on, and the machine looks for its IO, sets up what it found, and hands over to BASIC, or to a cartridge if one is in the slot."}
::

If it finds no video card, it uses the serial port instead, and everything appears in [a terminal](/using/serial) on your
computer.

## The `OK` prompt

`OK` is the {{ name }} saying *your turn*. Anything you type now gets read when you press <kbd>Enter</kbd>. There's no
shell, no file manager, no desktop: this prompt is the computer.

```basic
PRINT 12 * 12
```

```output
 144

OK
```

The **bytes free** are the room for your programs: thirty kilobytes, which in BASIC is a lot.

Now go on to [Your First Ten Minutes](/first-ten-minutes), and make it do something bigger. Is something not right? See
[When Something's Wrong](/troubleshooting).
::::::
