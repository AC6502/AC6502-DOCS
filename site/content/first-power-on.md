# First power-on

::machine{name="kim"}
Switch it on. The two-line display asks for a key, and waits.
::

::machine{name="ace cob dev"}
Switch it on. You hear a short beep, and the picture comes up. What it shows says which BIOS you have.
::

::machine{name="vcs"}
Switch it on with no cartridge in. You hear a short beep, and the picture comes up. What it shows says which BIOS you
have.
::

:::machine{name="kim"}
```output
--ESC TO START--
```

Press <kbd>ESC</kbd>, the only key it takes, and you're in the KC Monitor: an address on the left of the display, the
byte at that address on the right, and a keypad that changes it.

## BASIC, from a terminal

With a terminal on the serial port, the KIM starts BASIC as the others do. What comes up says which BIOS is in it:

::bios{v="2"}
```output
AC6502 BIOS v2.2
BASIC v2.0 30718 BYTES FREE
RAM RTC CF SER VIA SID

OK
```

That's BASIC, ready for you.
::

::bios{v="1"}
```output
-- 6502 BIOS v1.8 --
ENTER=BASIC  ESC=MONITOR

6502 BASIC V2.0
30718 BYTES FREE

OK
```

Press <kbd>Enter</kbd>, or just wait, and you get BASIC. Press <kbd>Esc</kbd> and you get the Monitor, a tool for
looking at memory directly.
::
:::

:::::machine{not="kim"}
::::bios{v="2"}
:::screen
---
src: /images/screens/boot-header.png
alt: A screen showing the AC6502 logo, then AC6502 BIOS v2.2, BASIC v2.0 30718 BYTES FREE, the list of cards, and OK.
caption: The logo, the version, the cards it found, and the prompt.
---
:::

That's BASIC, ready for you. There's no menu to wait through and nothing to press first.
::::

::::bios{v="1"}
:::screen
---
src: /images/screens/boot-splash-1.8.png
alt: "Two centered lines: 6502 BIOS v1.8, and ENTER=BASIC ESC=MONITOR."
caption: You have about five seconds to choose.
---
:::

Press <kbd>Enter</kbd>, or just wait, and you get **BASIC**. This is what you want, nearly always. Press <kbd>Esc</kbd>
and you get the **Monitor** instead, a tool for looking at memory directly.
::::

The machine below starts cold, exactly as if you'd reached for the switch. Click it before you type, or your keys go
to this page instead.

::emulator{label="Switch it on" caption="Cold from the switch."}
::
:::::

## The line of cards :bios-tag{v="2"}

`RAM RTC CF SER VIA SID VDP` is the machine telling you what it found. It looks for each of its cards as it starts, and
names the ones that answered:

| Name | What it found |
|---|---|
| `RAM` | The extra banked RAM |
| `RTC` | The clock, and the memory that survives the power going off |
| `CF` | The CompactFlash adapter |
| `SER` | The serial port |
| `VIA` | The chip behind the joysticks and the keyboard |
| `SID` | The sound chip |
| `VDP` | The video card |

::machine{name="ace"}
An ACE has all seven. A name that's missing is a part the machine couldn't find.
::

::machine{not="ace"}
A {{ name }} names the cards you fitted. One that's fitted and missing from the line is a card the machine couldn't
find.
::

## What it does before the prompt

::diagram{name="boot-flow" caption="Switch on, and the machine looks around to see which cards are fitted, sets up the ones it found, and hands over to BASIC, or to a cartridge if one is in the slot."}
::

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
