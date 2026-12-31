# Connectors

::machine{name="ace kim"}
Every socket, plug and header on the {{ name }}, and what is on each pin.
::

::machine{name="cob"}
Every socket and plug on the COB's cards, and what is on each pin.
::

::machine{name="dev"}
Every socket, plug and header on the DEV Board, and what is on each pin. Its VGA Card and Sound Card have their own.
::

::machine{name="vcs"}
Every socket, plug and header on the VCS, and what is on each pin.
::

## What there is

::machine{name="ace"}
| What | Connector | Where it goes |
|---|---|---|
| **Power** | 5 V barrel jack | 5 V DC, 2 A or more. Center positive |
| **Video** | VGA | Any monitor that takes VGA. 640 × 480 |
| **Audio L / R** | Two RCA jacks, with the same sound on both | Powered speakers, or a hi-fi input |
| **Serial** | DB-9 male | A laptop, through a null-modem cable |
| **Joystick A / B** | Two DB-9 male | Atari 2600-compatible sticks |
| **PS/2** | 6-pin mini-DIN | A PS/2 keyboard, working alongside the board's own |
| **Storage** | On the SD or CF adapter board | Your files |
| **Cartridge** | 2 × 20 card edge, standing up behind the keyboard | Cartridges |
| **Bus** | 2 × 20 box header | The whole 65C02 bus, for anything you build |
| **Port A / B** | Two 2 × 6 box headers | A GPIO Helper as a joystick, or a circuit of your own |
| **Paddles** | 1 × 4 pin header | Two paddles for the SID chip's own inputs |
::

::machine{name="cob"}
| What | Connector | Where it is |
|---|---|---|
| **Power** | Barrel jack, 5 V DC, 2 A or more, center positive | The Clock Card, or the Backplane Pro |
| **Video** | RCA jack, yellow: composite | The Video Card |
| **Video** | VGA | The VGA Card |
| **Audio** | Two RCA jacks, with the same sound on both | The Sound Card |
| **Paddles** | 1 × 4 pin header | The Sound Card, from Rev 1.1 |
| **Serial** | DB-9 female | The Serial Card |
| **Serial** | DB-9 male | The Serial Card Pro |
| **Port A / B** | Two 2 × 6 box headers | The GPIO Card, for the Keyboard Encoder Helper |
| **Keyboard** | DB-25, on a cable | Between the Keyboard Encoder Helper and the Keyboard Helper |
| **PS/2** | 6-pin mini-DIN | The Keyboard Encoder Helper |
| **Joystick A / B** | Two DB-9 male | The back of the Keyboard Helper |
| **Bus** | 2 × 20 box header | Each Backplane, for the ribbon cable to the next |
| **Card slots** | 2 × 20 card edge | The cards, and cartridges |
::

::machine{name="dev"}
| What | Connector | Where it goes |
|---|---|---|
| **Power and serial** | Micro USB, on the Teensy | Your computer |
| **USB Host** | USB-C | A keyboard, or an Xbox controller |
| **Network** | RJ45 | Your router |
| **SD card** | microSD, in the end of the Teensy | The BIOS, your programs and the disk |
| **Bus** | 2 × 20 box header | A Backplane, on a ribbon cable |
| **Card slot** | 2 × 20 card edge | One more card |
| **Panel** | 2 × 4 pin header | Four buttons of your own, for a case |
| **SPI** | 2 × 4 pin header | Free for a circuit of your own, at 3.3 V |
::

::machine{name="kim"}
| What | Connector | Where it goes |
|---|---|---|
| **Power** | 5 V barrel jack | 5 V DC, 2 A or more. Center positive |
| **Serial** | DB-9 female | A laptop, through a straight-through cable |
| **Breadboard headers** | A strip of sockets: 20, 20 and 10 | Your circuits |
| **Cartridge** | 2 × 20 card edge | One card from the COB, or a cartridge |
| **Bus** | 2 × 20 box header | A Backplane, on a ribbon cable |
::

::machine{name="vcs"}
| What | Connector | Where it goes |
|---|---|---|
| **Power** | 5 V barrel jack | 5 V DC, 2 A or more. Center positive. The three-board build has USB-C |
| **Cartridge** | 2 × 20 card edge, standing up | Cartridges |
| **Video** | VGA | Any monitor that takes VGA. 640 × 480 |
| **Audio L / R** | Two RCA jacks, with the same sound on both | Powered speakers, or a hi-fi input |
| **Port A / B** | Two 2 × 6 box headers | The joysticks, or a keyboard |
| **Paddles** | 1 × 4 pin header | Two paddles for the SID chip's own inputs |
| **Bus** | 2 × 20 box header | The whole 65C02 bus, for a Backplane or anything you build |

The three-board build has two more on its Input Board: a 6-pin mini-DIN for a **PS/2** keyboard, and a DB-25 for the COB's
**Keyboard Helper**.
::

::::machine{name="ace cob"}
## Joystick — DB-9

Both ports are wired the same way, port A to the VIA's port A and port B to
its port B.

| Pin | Port A | Port B | Direction |
|---|---|---|---|
| 1 | `PA4` | `PB4` | Up |
| 2 | `PA5` | `PB5` | Down |
| 3 | `PA6` | `PB6` | Left |
| 4 | `PA7` | `PB7` | Right |
| 5 | `PA3` | `PB3` | Y |
| 6 | `PA0` | `PB0` | A / fire |
| 7 | `PA1` | `PB1` | B |
| 8 | `GND` | `GND` | Ground |
| 9 | `PA2` | `PB2` | X |

:::warning{title="It reads backwards"}
A direction being **held** pulls its line to `0`. An untouched stick reads
`255` — every bit high. So the test is

```basic
IF (JOY(1) AND 16) = 0 THEN PRINT "UP"
```

and not `<> 0`. This trips everyone once. [Sticks and keys](/basic/controls)
has the full bit table.
:::
::::

::::machine{name="ace cob kim"}
## Serial

::machine{name="ace"}
The ACE is wired as **data terminal equipment**, the same as a PC. Two DTE
ends both transmit on pin 3 and listen on pin 2, which means they talk past
each other — so reaching a laptop needs a **null-modem** cable or adapter, not
a straight-through one.

| Pin | Signal | Direction |
|---|---|---|
| 1 | `DCD` | In — carrier detect |
| 2 | `RXD` | In — the ACE receives here |
| 3 | `TXD` | Out — the ACE transmits here |
| 4 | `DTR` | Out |
| 5 | `GND` | Ground |
| 6 | `DSR` | In |
| 7 | `RTS` | Out |
| 8 | `CTS` | In |
| 9 | — | Not connected |
::

::machine{name="cob"}
The two serial cards are wired in opposite ways, so each needs its own cable. The **Serial Card** is wired as a modem is, and
a **straight-through** cable takes it to a laptop. The **Serial Card Pro** is wired as a PC is, and needs a **null-modem**
cable.

| Pin | Serial Card (female) | Serial Card Pro (male) |
|---|---|---|
| 1 | Joined to 4 and 6 | `DCD`, in |
| 2 | `TXD`, out | `RXD`, in |
| 3 | `RXD`, in | `TXD`, out |
| 4 | Joined to 1 and 6 | `DTR`, out |
| 5 | `GND` | `GND` |
| 6 | Joined to 1 and 4 | `DSR`, in |
| 7 | `CTS`, in | `RTS`, out |
| 8 | `RTS`, out | `CTS`, in |
| 9 | Not connected | Not connected |
::

::machine{name="kim"}
The KIM is wired as a modem is, so a **straight-through** cable takes it to a laptop.

| Pin | Signal | Direction |
|---|---|---|
| 1 | Joined to 4 and 6 | |
| 2 | `TXD` | Out: the KIM transmits here |
| 3 | `RXD` | In: the KIM receives here |
| 4 | Joined to 1 and 6 | |
| 5 | `GND` | Ground |
| 6 | Joined to 1 and 4 | |
| 7 | `CTS` | In |
| 8 | `RTS` | Out |
| 9 | Not connected | |
::

19200 baud, 8 data bits, no parity, one stop bit.
[Serial and a Terminal](/using/serial) covers what to do once it is plugged in.

:::tip{title="Leave the serial jumpers on ground"}
::machine{name="ace"}
`CTS EN` and `DCD EN` are two jumpers beside the port.
::

::machine{name="cob"}
The Serial Card has a jumper called `CTS EN`, and the Serial Card Pro one called `DCD EN`.
::

::machine{name="kim"}
`CTS EN` is the jumper beside the port.
::

On ground, the serial port can always send and always receive, and a cable with
three wires is enough.

On the cable's side, they let the other end stop it. `CTS` stops it sending, and `DCD` stops it
receiving. Plug it into something that doesn't drive those lines, and you get **no prompt and no
echo at all**. It looks broken. It isn't; it is waiting.

The [emulator](/using/emulator) has the same two jumpers, in
**Settings → SERIAL**, or `--cts` and `--dcd` on the command line, and they behave the same way.
:::
::::

::::machine{name="dev"}
## Serial

The DEV's serial port is inside its USB cable, so there are no pins to wire. Your computer sees three ports:

| Port | What it is |
|---|---|
| 1 | A menu for the DEV itself: run, stop, step, load |
| 2 | The machine's serial port, for [a terminal](/using/serial) |
| 3 | Commands, one line each, for a program of yours |
::::

::::machine{name="ace cob vcs"}
## PS/2 — 6-pin mini-DIN

| Pin | Signal |
|---|---|
| 1 | `PS2DATA` |
| 2 | Not connected |
| 3 | `GND` |
| 4 | `VCC` |
| 5 | `PS2CLK` |
| 6 | Not connected |

::machine{name="ace"}
A keyboard here works *alongside* the board's own keys rather than instead of
them — both end up in the same buffer, and you can type on either without
switching anything.
::

::machine{name="cob vcs"}
A keyboard here works *alongside* the Keyboard Helper. You can have both, and type on either without switching anything.
::
::::

## The bus, and the cartridge edge

::machine{name="ace kim vcs"}
The bus header and the cartridge slot carry exactly the same forty
signals in the same order: the whole 65C02 bus, brought out twice. Odd pins
down one side, even pins down the other.
::

::machine{name="cob"}
Every card slot, and the header at the end of each Backplane, carries the same forty signals in the same order: the whole
65C02 bus. Odd pins down one side, even pins down the other.
::

::machine{name="dev"}
The bus connector and the card slot carry the same forty signals in the same order: the whole 65C02 bus. Odd pins down one
side, even pins down the other.
::

| Pin | Signal | Pin | Signal |
|---|---|---|---|
| 1 | `GND` | 2 | `VCC` |
| 3 | `RESB` | 4 | `HRDB` (`EXP1`) |
| 5 | `IRQB` | 6 | `HRDB` (`EXP0`) |
| 7 | `NMIB` | 8 | `A15` |
| 9 | `RDY` | 10 | `A14` |
| 11 | `BE` | 12 | `A13` |
| 13 | `RWB` | 14 | `A12` |
| 15 | `SYNC` | 16 | `A11` |
| 17 | `PHI2` | 18 | `A10` |
| 19 | `EXP3` | 20 | `A9` |
| 21 | `EXP2` | 22 | `A8` |
| 23 | `D7` | 24 | `A7` |
| 25 | `D6` | 26 | `A6` |
| 27 | `D5` | 28 | `A5` |
| 29 | `D4` | 30 | `A4` |
| 31 | `D3` | 32 | `A3` |
| 33 | `D2` | 34 | `A2` |
| 35 | `D1` | 36 | `A1` |
| 37 | `D0` | 38 | `A0` |
| 39 | `VCC` | 40 | `GND` |

::machine{name="ace kim vcs"}
**Pins 4 and 6 are for cartridges.** A cartridge grounds them, which takes `$C000–$FFFF` from the ROM so that the cartridge
answers there. Don't use them for anything else.
::

::machine{name="cob"}
**Pins 4 and 6 are for cartridges.** A cartridge grounds them, which takes `$C000–$FFFF` from the ROM so that the cartridge
answers there. That works only with the two `HRDB` shunts fitted on the Memory Card. In a COB that never uses cartridges,
leave the shunts off, and the two pins are yours.
::

::machine{name="dev"}
**Pins 4 and 6 do nothing on a DEV.** On the other machines a cartridge grounds them to take the ROM's place. The DEV loads
cartridges from its SD card instead.
::

**Pins 19 and 21, `EXP3` and `EXP2`, are always free,** for a line of your own between two cards.

**Five lines are shared by every board:** `RESB`, `IRQB`, `NMIB`, `RDY` and `BE`. Each is held high by one resistor, on the
board with the processor. A circuit may pull one low, and must never drive one high.

::machine{name="dev"}
On a DEV, leave `RESB` and `BE` alone too. The Teensy drives `RESB` itself, and it can't let go of the bus.
::

::::machine{name="kim"}
## The breadboard headers

The strip above the breadboards has the bus on its first two parts and the selects on the third. From left to right:

| Part | Pins |
|---|---|
| **First 20** | `GND`, `RESB`, `IRQB`, `NMIB`, `RDY`, `BE`, `RWB`, `SYNC`, `PHI2`, `EXP3`, `EXP2`, `D7`, `D6`, `D5`, `D4`, `D3`, `D2`, `D1`, `D0`, `VCC` |
| **Next 20** | `VCC`, `HRDB`, `HRDB`, `A15`, `A14`, `A13`, `A12`, `A11`, `A10`, `A9`, `A8`, `A7`, `A6`, `A5`, `A4`, `A3`, `A2`, `A1`, `A0`, `GND` |
| **Last 10** | `GND`, `IO1B`, `IO2B`, `IO3B`, `IO4B`, `IO5B`, `IO6B`, `IO7B`, `IO8B`, `VCC` |

Each select goes low when the processor uses its 1 KB window of the memory, if its **IO ENABLE** switch is on.
`IO5B` is the serial port's. Use `IO6B`, at `$9400`, for a circuit of your own.
::::

::::machine{name="ace cob vcs"}
## GPIO — port A and port B

Two 2 × 6 box headers bring the 65C22 VIA's ports out, ten signals each.

::machine{name="cob"}
They are on the GPIO Card, and the Keyboard Encoder Helper plugs into both.
::

::machine{name="vcs"}
Each takes a joystick: `PORT B` is `JOY(1)`, and `PORT A` is `JOY(2)`. `PA4` to `PA7` are up, down, left and right, and
`PA0` to `PA3` are the four buttons, `A`, `B`, `X` and `Y`. Port B is the same.
::

| Pin | Signal | Pin | Signal |
|---|---|---|---|
| 1 | `VCC` | 2 | `GND` |
| 3 | `PA7` | 4 | `PA0` |
| 5 | `PA6` | 6 | `PA1` |
| 7 | `PA5` | 8 | `PA2` |
| 9 | `PA4` | 10 | `PA3` |
| 11 | `CA1` | 12 | `CA2` |

Port B's header is the same with `PB0`–`PB7`, `CB1` and `CB2`.

These are the *same* sixteen lines the keyboard matrix and the two joysticks
use. Anything you hang here takes turns with them — see
[The keyboard and the sticks](/assembly/input) for the handshake.
::::

::::machine{name="cob vcs"}
## Keyboard — DB-25 {#keyboard-db-25}

The cable between the keyboard and its controller. It carries both ports whole.

| Pin | Signal | Pin | Signal |
|---|---|---|---|
| 1 | `VCC` | 14 | `GND` |
| 2 | `PA0` | 15 | `PA1` |
| 3 | `PA2` | 16 | `PA3` |
| 4 | `PA4` | 17 | `PA5` |
| 5 | `PA6` | 18 | `PA7` |
| 6 | `CA2` | 19 | `CA1` |
| 7 | `GND` | 20 | `CB1` |
| 8 | `CB2` | 21 | `PB7` |
| 9 | `PB6` | 22 | `PB5` |
| 10 | `PB4` | 23 | `PB3` |
| 11 | `PB2` | 24 | `PB1` |
| 12 | `PB0` | 25 | `GND` |
| 13 | `VCC` | | |
::::

::::machine{name="ace"}
## Two internal headers

**Keyboard** — a 1 × 16 header at 2 mm pitch: pins 1–8 are `PA0`–`PA7` (the
matrix rows), pins 9–16 are `PB0`–`PB7` (the columns). On a standard ACE the
board's own switches are soldered across it.
[The keyboard matrix](/reference/keyboard-matrix) has the grid.

**Storage** — a 2 × 10 socket carrying eight data lines, three address lines,
a read strobe, a write strobe and one chip select. That chip select is I/O slot
4, which is why the disk appears at `$8C00`. The SD and CF adapter boards plug in here.

## Headers for a case

Five headers are left empty on a standard build. They are for an ACE built
into a full enclosure, which AC6502 doesn't offer today. In such a build, the
parts a person handles are mounted on the case and wired to the board through
these headers, and the matching parts on the board are left off. For example,
the ACE Board can sit inside a case with its power jack, power switch and key
switches left off, and a Keyboard Helper as its keyboard. Each header is a
plain 2.54 mm pin header, except the keyboard's.

| Header | What goes on the case | What to leave off the board |
|---|---|---|
| `RESET SW` | A reset button. The header is wired across the board's own reset button | Nothing: both buttons reset the machine |
| `VCC` | The power jack and power switch: 5 V on pin 1, ground on pin 2 | The barrel jack and the power switch |
| `POWER LED` | A power LED: anode on pin 1, which is `VCC` | The board's power LED, which shares its resistor |
| `AUDIO` | An audio jack or an amplifier: the same signal as the RCA jacks, on pin 1 | The RCA jacks, if the case has its own |
| `KEYBOARD` | A keyboard matrix, such as a Keyboard Helper (see [Two internal headers](#two-internal-headers)) | The key switches |

The `VCC` header joins the supply after the power switch, so nothing on the
board protects it. The supply on the case must be a regulated 5 V, wired the
right way around.

The [AC6502-ACE repository](https://github.com/AC6502/AC6502-ACE/blob/main/Hardware/README.md#off-board-headers)
gives each header's reference on the board, and the same headers on the other
AC6502 boards.
::::

::::machine{name="ace cob vcs"}
## Paddles

The SID chip has two inputs of its own, for paddles. They are on a 1 × 4 header.

::machine{name="cob"}
It is on the Sound Card, from Rev 1.1.
::

| Pin | Signal |
|---|---|
| 1 | `GND` |
| 2 | `POTY`, read at `$981A` |
| 3 | `POTX`, read at `$9819` |
| 4 | `VCC` |

A paddle is a variable resistor between `VCC` and its input. The SID's datasheet also asks for a capacitor from each
input to ground, 1000 pF with a 470 kΩ paddle. The board doesn't have them, so add them to whatever you plug in. Paddles
haven't been tried on an AC6502 yet.
::::

::::machine{name="dev"}
## Panel

Four buttons on a case work beside the ones on the board. Each goes between its pin and the ground pin next to it.

| Pin | Button |
|---|---|
| 1 | Run/Stop |
| 3 | Step |
| 5 | Clock |
| 7 | Reset |
::::

::machine{name="cob"}
## Headers for a case

A few small headers, such as `RESET SW` and `POWER LED`, are left empty on a standard build. They are for a machine built
into a full enclosure, with its buttons and its power jack on the case.
[The COB's repository](https://github.com/AC6502/AC6502-COB/blob/main/Hardware/README.md#off-board-headers) lists them.
::

::machine{name="kim"}
## Headers for a case

A few small headers, such as `RESET SW` and `POWER LED`, are left empty on a standard build. They are for a machine built
into a full enclosure, with its buttons and its power jack on the case.
[The KIM's repository](https://github.com/AC6502/AC6502-KIM/blob/main/Hardware/README.md#off-board-headers) lists them.
::

::machine{name="vcs"}
## Headers for a case

A few small headers, such as `RESET SW` and `POWER LED`, are left empty on a standard build. They are for a machine built
into a full enclosure, with its buttons and its power jack on the case.
[The VCS's repository](https://github.com/AC6502/AC6502-VCS/blob/main/Hardware/README.md#off-board-headers) lists them.
::

::::machine{name="ace"}
:::card-link
**[Connectors card](/cards/connectors.html)** — every pinout on two
printable pages, for the bench.
:::
::::
