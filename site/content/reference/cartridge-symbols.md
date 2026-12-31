# The Cartridge Symbols

The row of symbols along the bottom of a cartridge's label says what the machine must have for the program on it to run. This
is Wizards Lab's:

:symbols{of="TMS or VDP, JOY or KEY, SID outline"}

It runs with either video card, it needs a joystick or a keyboard, and it has sound if there is a SID.

## How to read them

| | |
|---|---|
| :symbols{of="SID"} | **Solid:** the cartridge needs it. |
| :symbols{of="SID outline"} | **Outline:** the cartridge uses it if it's fitted, and works without it. |
| :symbols{of="JOY or KEY"} | **Joined:** any one of them will do. |

## Every symbol

<<< table cartridge-symbols

The number on `RAM 256` and `RAM 512` is the [banked RAM](/assembly/banking) in the machine. It isn't the size of a
[Flash Cart](/assembly/flash-carts).

**Paddles can be read two ways,** so `PAD` has a second symbol beside it. `SID` means the sound chip reads them, through its own
paddle inputs. `VIA` means the Paddle Helper's own chip does, on a GPIO port. The helper has a jumper for each paddle: set both to
match.

## Joined symbols

<<< table cartridge-symbols-joined

## Speed and BIOS

**No speed symbol** means the cartridge was made for 1 MHz, the standard speed. `1 MHZ` and `2 MHZ` are for one that runs
right at that speed only, and the two joined are for one that runs right at both.

**A BIOS symbol** means that release, or a later one with the same first number: `BIOS 1.7` runs with 1.7 to 1.9, but not
with 2.3. Without one, any release of the BIOS that goes with the video card will do.

:symbols{of="BIOS 1.6, BIOS 1.7, BIOS 1.8, BIOS 1.9, BIOS 2.1, BIOS 2.2, BIOS 2.3"}

## If the cartridge says it needs something

A cartridge can look for what it needs as it starts. If a part is missing, it prints the word on the label and stops:

```output
NEEDS SID
```

Look for that part first: is it fitted, and is it switched on? An ACE and a KIM have an **IO ENABLE** switch for each one.
`NEEDS VIA` means the joystick, the keyboard or a Paddle Helper, because the VIA is the chip that reads them.

## Making a label

The symbols and a label template are with the [cartridge shell](https://github.com/AC6502/AC6502-VCS/blob/main/CAD/README.md)
in AC6502-VCS. The label is 3 × 1½ inches, and nine symbols fit across it, counting each one in a joined symbol.
[Writing a cartridge](/assembly/cartridges#say-what-it-needs) is how to make the program check for them.

:::card-link
**[Cartridge Symbols card](/cards/cartridge-symbols.html)**: every symbol on one printable page.
:::
