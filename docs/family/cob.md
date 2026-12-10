<script setup>
import { data as facts } from '../.vitepress/data/facts.data.mts'
const cob = facts.systems.systems.find(s => s.id === 'cob')
</script>

# COB — Computer On a Backplane

::: info The COB runs BIOS 1.8
The COB's video cards are the TMS9918A and its Pico9918 stand-in.
It runs BIOS 1.8, not the BIOS 2.2 this guide describes, so its programming
reference — the Monitor, the TMS9918A's screen modes, the BIOS it boots — is the
[BIOS 1.6 edition](https://acwright.github.io/6502-DOCS/v1/family/cob) of this guide,
which holds for 1.8: 1.7 changed two of the boot probes, and 1.8 adds the
three changes BIOS 2.2 brought, among them a `GOTO` that runs from the prompt
and [the serial mirror](/using/serial#the-serial-mirror).
The rest of this page is about the machine itself, and holds either way.
:::

The first machine in the family, and still the best one to build if you want to
*see* how a 6502 computer works.

<Figure
  src="/images/photos/cob.jpg"
  alt="A backplane seen from the side with about a dozen cards standing upright in its slots, each labeled along its top edge."
  caption="A COB Rev 1.0 with its cards in, on a Backplane Pro. Every card is one job — processor, memory, video, sound, storage — and every card comes out."
/>

There is no motherboard here. A passive backplane carries the bus across five
slots and nothing else; every function is a card you choose to fit. Want video?
Fit the VGA card. Don't need sound? Leave the slot empty. The machine boots
either way — the BIOS looks around at startup, notes what it found, and does
without whatever isn't there.

Five slots not enough? A Backplane Helper chains another backplane onto the
first, and you can keep chaining. Nothing in the design caps it — the limit is
how far the bus will carry before the signals give up.

Building it one card at a time is how the whole architecture got proved, and
it's why the rest of the family works the way it does. If you're laying out your
own 6502 board, this is the reference design to read.

## The backplanes

<ul>
  <li v-for="board in cob.boards" :key="board.name">
    <strong>{{ board.name }}</strong><span v-if="board.detail"> — {{ board.detail }}</span>
  </li>
</ul>

Power comes in on a DC barrel jack; the Backplane Pro Rev 1.1 adds an on-board
power switch and moves to all through-hole parts, which makes it a much
friendlier first build.

## The card catalog

<table>
  <thead><tr><th>Card</th><th>What it adds</th></tr></thead>
  <tbody>
    <tr v-for="item in cob.optional" :key="item.part">
      <td>{{ item.part }}</td>
      <td>{{ item.role }}<span v-if="item.detail"> — {{ item.detail }}</span></td>
    </tr>
  </tbody>
</table>

Several come in a **Pro** variant, which is generally the later, better-behaved
revision. The **Blinkenlights Card** does nothing useful and is worth fitting
anyway.

## A minimum machine

CPU Card, Memory Card, and either a VGA Card or a Serial Card so there's
somewhere to put the prompt. That's a working computer with BASIC on it.
Everything else is an upgrade.

## Where to get it

Schematics, board files, bills of materials and the keyboard controller
firmware are all in the
[AC6502-COB repository](https://github.com/AC6502/AC6502-COB). The printable
reference sheet is [here](/cards/cob.html).

The COB's cards are also what you'd use to build a
[standalone KIM](/addons/kim#building-a-kim-on-its-own).

<div class="card-link">

📄 **[AC6502-COB card](/cards/cob.html)** — the machine on two printable
pages. The [card index](/reference/) has the rest.

</div>
