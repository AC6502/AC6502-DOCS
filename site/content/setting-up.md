# Setting Up

::machine{name="ace"}
Five minutes and a handful of cables. There's no keyboard to find, because the {{ name }} has one built in. Switch
the power on last.
::

::machine{name="cob"}
Put the cards in their slots first, then the cables. Plug in the power last.
::

::machine{name="dev"}
The DEV Board runs the program; the cards on its Backplane give it a picture and sound. Plug the cards in first, and
the power in last.
::

::machine{name="kim"}
The keypad and the display are on the board, so the power is all it needs. A serial cable adds BASIC, from a terminal
on your computer.
::

::machine{name="vcs"}
A picture, sound, a stick and a cartridge. Put the cartridge in with the power off.
::

:::machine{name="ace"}
::ports{alt="What plugs into the ACE: a VGA monitor, a PS/2 keyboard, two joysticks, powered speakers and 5 V power, each joined to its port on the back edge of the board"}
::

## The monitor

A **VGA cable** from the ACE's video connector to any VGA monitor. Most flat panels made before about 2018 have a VGA
socket. If yours doesn't, use a VGA-to-HDMI converter box with its own power supply.

::details{title="Why the converter needs power"}
VGA is an analog signal and HDMI is a digital one, so the box has to turn one into the other. That takes electronics, and
the electronics need power, usually from a USB cable. A plain VGA-to-HDMI cable or adapter with no power of its own only
joins the wires, and the screen stays black.

Each box works in one direction only. The one you want says **VGA in, HDMI out**.
::

## The keyboard

Nothing to do. The ACE's keyboard is soldered to the board, and it's live the moment the machine is on.

::details{title="Using a separate keyboard instead"}
Two other options exist, and they're both really for people building an ACE into a case rather than using one:

- The **PS/2 socket** takes an old-fashioned keyboard with a round purple plug. Some USB keyboards work there too, on a
  USB-to-PS/2 adapter: [here is one that does](/troubleshooting#keys-repeating-or-keys-getting-missed).
- The **8×8 matrix header** takes a keyboard you've wired yourself, so the keys can live on the outside of an enclosure
  while the board lives inside.
::

## Sound

An **RCA cable** from the audio output to a powered speaker, an amplifier, or the line-in on a set of computer
speakers. The ACE puts out line level, not speaker level.

## Joysticks

Two ports, both **Atari 2600-compatible**. One is `J6`, the other is `J8`.

::tip{title="Which is which in BASIC"}
`J6` reads as `JOY(2)` and `J8` reads as `JOY(1)`. Yes, that's backwards from what you'd guess. If your game moves the
wrong player, that's why.
::

## The disk

An **SD card** in the ACE SD Adapter, or a **CompactFlash card** in the ACE CF Adapter. You don't need one to start, but
your programs are gone at power-off without it. [Storage](/using/storage) gets a new card ready.

## Power

**5 V DC** into the barrel jack, center positive, 2 A or more. Do this last, once everything else is seated. Nothing on
the board protects it from a supply that is wired the other way around, so check the label first.
:::

:::machine{name="cob"}
::ports{alt="What plugs into the COB: 5 V power on the Clock Card, a TV or monitor on the Video Card's composite jack, powered speakers on the Sound Card, and two joysticks on the back of the keyboard's case"}
::

## The cards

With the power off, stand each card in a slot. Any slot will do, because the bus is the same in all of them. Line up the
card's edge before you push, and press it home evenly.

Each card needs its jumper set once, so that the BIOS can find it.
[The jumpers that choose a card's window](/the-machine#the-jumpers-that-choose-a-card-s-window) has the list.

If you have two Backplanes, join them with the ribbon cable, pin 1 to pin 1.

## The monitor

- **The Video Card** gives composite video, from its yellow jack. It goes to a TV or a monitor with that input.
- **The VGA Card** gives VGA, for any VGA monitor. If yours has no VGA socket, use a VGA-to-HDMI converter box with its own
  power supply.
- **With neither,** use a terminal on your computer, through a serial card: see
  [Serial and a Terminal](/using/serial).

::details{title="Why the converter needs power"}
VGA is an analog signal and HDMI is a digital one, so the box has to turn one into the other. That takes electronics, and
the electronics need power, usually from a USB cable. A plain VGA-to-HDMI cable or adapter with no power of its own only
joins the wires, and the screen stays black.

Each box works in one direction only. The one you want says **VGA in, HDMI out**.
::

## The keyboard and the joysticks

The **Keyboard Helper** goes on its cable to the end of the Backplanes. A PS/2 keyboard plugs in there too, in its place or
beside it. So do some USB keyboards, on a USB-to-PS/2 adapter:
[here is one that does](/troubleshooting#keys-repeating-or-keys-getting-missed).

Two **Atari 2600-compatible** joysticks plug into the back of the Keyboard Helper.

## Sound

An **RCA cable** from either jack on the Sound Card to a powered speaker, or the line-in of an amplifier.

## The disk

A **CompactFlash card** in the Storage Card, pushed in with the power off. [Storage](/using/storage) gets a new one ready.

## Power

**5 V DC**, center positive, 2 A or more, into the Clock Card or the Backplane Pro, whichever you have. Do this last. Nothing protects
the cards from a supply that is wired the other way around, so check the label first.
:::

:::machine{name="dev"}
::ports{alt="What plugs into the DEV: a computer on the Teensy's USB port for power and serial, a network cable, a USB keyboard or controller, a VGA monitor on the VGA Card and powered speakers on the Sound Card"}
::

## The SD card

The DEV starts from a microSD card in the Teensy, so make that first. Format it as FAT32, make a folder on it called
`ROMs`, and copy the BIOS into that as `BIOS.bin`. [The SD card](/the-machine#the-sd-card) has the other folders.

[The BIOS's releases](https://github.com/AC6502/AC6502-BIOS/releases) have the file. [Your video
card](#which-video-card-do-you-have) decides which one: the newest 1.x, or the newest 2.x.

## The cards

Join the Backplane to the DEV Board with the ribbon cable, pin 1 to pin 1. Then stand the **VGA Card** and the **Sound
Card** in its slots. Any slot will do.

Use the plain Backplane. The Backplane Pro has a reset and a clock of its own, which would work against the DEV's.

## The monitor

A **VGA cable** from the VGA Card to any VGA monitor. If yours has no VGA socket, use a VGA-to-HDMI converter box with its
own power supply.

The COB's **Video Card** works in the VGA Card's place. Its yellow jack gives composite video, for a TV or a monitor with
that input.

::details{title="Why the converter needs power"}
VGA is an analog signal and HDMI is a digital one, so the box has to turn one into the other. That takes electronics, and
the electronics need power, usually from a USB cable. A plain VGA-to-HDMI cable or adapter with no power of its own only
joins the wires, and the screen stays black.

Each box works in one direction only. The one you want says **VGA in, HDMI out**.
::

## Sound

An **RCA cable** from either jack on the Sound Card to a powered speaker, or the line-in of an amplifier.

## The keyboard and the controller

A **USB keyboard** in the USB-C socket at the front. For a joystick, plug in an **Xbox One or Xbox 360 controller**. To have
both, use a USB hub.

## The network

An **Ethernet cable** to your router. You can leave it out: the DEV works without it, and only the control page at
`http://6502.local/` needs it.

## Power

A **USB cable** from your computer to the Teensy, at the back. It powers the DEV, and gives your computer a serial port to
it. Do this last.
:::

:::machine{name="kim"}
::ports{alt="What plugs into the KIM: a computer as its terminal on the serial port, and 5 V power"}
::

## The jumpers

Two jumpers have to be right before you switch on.

- **`KIM ENABLE`** on `KIM`, so that the keypad and the display work.
- **`CTS EN`** on ground, so that the serial port works with any cable.

## Serial, if you want it

A serial cable gives you a terminal on your computer. You don't need it for the keypad, but you do for BASIC.

Use a **straight-through** cable from the DB-9 port to a USB-to-serial adapter. [Serial and a Terminal](/using/serial) has
the rest.

## Power

**5 V DC** into the barrel jack, center positive, 2 A or more. Nothing on the board protects it from a supply that is wired the other way
around, so check the label first.
:::

:::machine{name="vcs"}
::ports{alt="What plugs into the VCS: a cartridge in its slot, a VGA monitor, powered speakers and 5 V power"}
::

## The cartridge

With the power off, stand the cartridge in the slot with its label to the front, and press it home. Always switch off
before you change it.

## The joysticks

One **GPIO Helper** for each player, on a ribbon cable. A GPIO Helper has two ports: use the one marked `PORT A`, and
leave the other empty. On the VCS, the port says whose joystick it is:

| Port on the VCS | Player |
|---|---|
| `PORT B` | 1, `JOY(1)` in BASIC |
| `PORT A` | 2, `JOY(2)` in BASIC |

## The monitor

A **VGA cable** to any VGA monitor. If yours has no VGA socket, use a VGA-to-HDMI converter box with its own power supply.
The video card also takes other adapters, which give HDMI or SCART directly.

::details{title="Why the converter needs power"}
VGA is an analog signal and HDMI is a digital one, so the box has to turn one into the other. That takes electronics, and
the electronics need power, usually from a USB cable. A plain VGA-to-HDMI cable or adapter with no power of its own only
joins the wires, and the screen stays black.

Each box works in one direction only. The one you want says **VGA in, HDMI out**.
::

## Sound

An **RCA cable** from either jack to a powered speaker, or the line-in of an amplifier.

## A keyboard, for BASIC

You don't need one to play. On the VCS Board, a keyboard plugs in through the COB's Keyboard Encoder Helper, on both port
headers. On the three-board build, it plugs into the Input Board.

## Power

**5 V DC**, 2 A or more. The VCS Board takes it at the barrel jack, center positive, and nothing protects the board from a supply that is
wired the other way around, so check the label first. The three-board build takes USB-C.
:::

::machine{not="kim"}
## Which video card do you have?

The video card decides which BIOS the machine runs. Choose yours, and the rest of this guide follows it.
::

::machine{name="kim"}
## Which BIOS is in it?

The KIM has no video card, so it runs either BIOS. Choose yours, and the rest of this guide follows it.
::

:::::machine{name="ace"}
::::bios-choice
:::bios-card{v="2" title="A PICO9918 PRO running AC6502-PICOVDP"}
The card this guide builds an ACE with.
:::
:::bios-card{v="1" title="An earlier pico9918"}
It stands in for a TMS9918A. Its firmware has to be [v1.0.3 or newer](/troubleshooting#a-game-stalls-now-and-then).
:::
::::
:::::

:::::machine{name="cob"}
::::bios-choice
:::bios-card{v="1" title="The Video Card, with a TMS9918A"}
Composite video.
:::
:::bios-card{v="1" title="The VGA Card, with a pico9918"}
It stands in for a TMS9918A. Its firmware has to be [v1.0.3 or newer](/troubleshooting#a-game-stalls-now-and-then).
:::
:::bios-card{v="2" title="A PICO9918 PRO running AC6502-PICOVDP"}
On a VGA Card Rev 1.1, or a Rev 1.0 with one wire added.
:::
::::
:::::

:::::machine{name="dev"}
::::bios-choice
:::bios-card{v="1" title="The Video Card, with a TMS9918A"}
Composite video. The `BIOS.bin` on the SD card is the newest 1.x.
:::
:::bios-card{v="1" title="The VGA Card, with a pico9918"}
It stands in for a TMS9918A. The `BIOS.bin` is the newest 1.x. Its firmware has to be [v1.0.3 or newer](/troubleshooting#a-game-stalls-now-and-then).
:::
:::bios-card{v="2" title="A PICO9918 PRO running AC6502-PICOVDP"}
On a VGA Card Rev 1.1, or a Rev 1.0 with one wire added. The `BIOS.bin` is the newest 2.x.
:::
::::
:::::

:::::machine{name="kim"}
::::bios-choice
:::bios-card{v="1" title="BIOS 1.x in the 32 KB EEPROM"}
What a KIM is usually built with.
:::
:::bios-card{v="2" title="BIOS 2.x in the 32 KB EEPROM"}
It works the same from the keypad. BASIC has more in it.
:::
::::
:::::

:::::machine{name="vcs"}
::::bios-choice
:::bios-card{v="1" title="A pico9918"}
It stands in for a TMS9918A. Its firmware has to be [v1.0.3 or newer](/troubleshooting#a-game-stalls-now-and-then).
:::
:::bios-card{v="2" title="A PICO9918 PRO running AC6502-PICOVDP"}
On an Output Board Rev 1.1, or a Rev 1.0 with one wire added.
:::
::::
:::::

::machine{not="kim"}
Not sure? [The first thing the machine shows you](/first-power-on#which-bios-do-you-have) tells you.
::

::machine{name="kim"}
Not sure? The keypad works the same with either. [BASIC, from a terminal](/first-power-on#which-bios-do-you-have), tells
you which it is.
::
