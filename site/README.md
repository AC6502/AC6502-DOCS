# The site

This folder is [docs.ac6502.org](https://docs.ac6502.org). It has the look and the menu of [ac6502.org](https://ac6502.org), and
one guide for all five machines and both BIOS lines.

It is built with [Nuxt](https://nuxt.com), [Nuxt Content](https://content.nuxt.com) and
[Tailwind CSS](https://tailwindcss.com), which write every page as a finished HTML file.

## Running it

You need Node.js 22.13 or newer. From this folder:

```sh
npm install        # once, and again after package.json changes
npm run dev        # a live copy at http://localhost:3000 that reloads as you edit
npm run generate   # writes the site to .output/public/, with the search and a page at every old address
npm run preview    # serves .output/public/ at http://localhost:3000, as GitHub Pages would
```

## Writing a page

A page is a Markdown file in `content/`, with its line in `data/contents.json`: its title in the contents, in title case, its address,
and `"machines": true` if its text changes with the machine. Those pages have an address for each machine
(`/kim/setting-up`); every other page has one (`/basic/machine`). The Welcome page, `content/index.md`, is at `/kim` and
so on, and `/` shows the reader's own. Link to either by its address without the machine:
`[Setting up](/setting-up)` goes to the reader's own.

**Text for one machine, or for all but one.** `{{ name }}` is the machine's name.

```md
::machine{name="ace cob"}
The {{ name }} has a keyboard.
::

::machine{not="kim"}
Plug the monitor in.
::
```

**A switch, where the two BIOS lines differ.** Two blocks, one straight after the other, 2.x first:

```md
::bios{v="2"}
BASIC tells you where it stopped.
::

::bios{v="1"}
You land in the Monitor.
::
```

**A tag, on a section only one line has:** `## Handing SYS the registers :bios-tag{v="2"}`

**A page only one line has:** `bios: 2` at the top of the page and in `data/contents.json`, and `other:` with the
address of the same subject for the other line.

**A table from `data/`** is `<<< table kernal-calls`, on a line of its own; `modules/lib/tables.ts` has them all. One value is
`{{ kernal.publishedSlots }}`, the file's name and the way to it.

**A listing** comes from its tested file: `<<< samples/basic/countdown.bas`, on a line of its own. Give a fence its
language, `basic`, `asm` or `sh`, or `output` for what the machine or a terminal shows, or `text`.

**Boxes and pictures** are `::tip{title="…"}`, `::warning`, `::info`, `::danger`, `::details`, `::photo`, `::screen`,
`::diagram`, `::tour`, `::ports`, `::lcd`, `::card-link`, `::program`,
`::emulator` and `::kim`; the pages here have an example of each. A block inside another needs fewer colons than the
one around it.

**A drawing that differs with the BIOS** has a second file by the same name in `app/assets/diagrams/bios-1/`, for 1.x, kept by hand.
The page gives it the same switch as the text.

**A cartridge's symbols** are `:symbols{of="TMS or VDP, JOY or KEY, SID outline"}`, in the order of its label. Each name is a
file in `app/assets/symbols/`. Give a cartridge on the Software page the symbols for what it does, tried in the emulator with
each video card and with parts left out (`--empty`).

**The tour** of a machine is `::tour{machine="ace"}` with a `::stop{title="…"}` for each point, in order. The points and
pictures come from ac6502.org's tour (`data/tours.json`); the text is the page's own.

**A page that only some machines' contents list,** such as *The KIMulator*: `"only": ["kim"]` in `data/contents.json`. It has
one address, and a link reaches it from anywhere. `"instead"` is the page the other machines list in its place, and the machine
menu goes there.

**A title of its own for one machine,** such as *The Keypad* for the KIM: `"titles": { "kim": "The Keypad" }` in
`data/contents.json`.

The build stops, and says where, when a block is left open or has a name it doesn't know, a switch has one side, a
tour's stops aren't ac6502.org's, a listing's file or a table is missing, or a link goes nowhere.

## Checking it

From the repository's own folder:

```sh
npm run check:voice
npm run build
npm run links -- --offline  # every link and heading in the built site; without --offline, the web too
npm run demos               # every button that starts an emulator, pressed in Chrome
```

[docs/CONTRIBUTING.md](../docs/CONTRIBUTING.md) has the other checks. `npm run verify` runs them all, before a push.

## Where things are

| Path | What it holds |
|---|---|
| `content/` | The pages |
| `data/` | The contents, the machines, and the addresses of the guide this one replaced |
| `scripts/old-addresses.mjs` | Makes a page at each old address that sends the reader on. The last step of `npm run generate` |
| `app/assets/diagrams/` | The drawings, which `npm run diagrams` makes in the repository's own folder. `bios-1/` has the ones that differ in 1.x, drawn by hand |
| `app/assets/symbols/` | The cartridge symbols, exact copies of [AC6502-VCS](https://github.com/AC6502/AC6502-VCS)'s `CAD/Parts/Cart Shell/Symbols/`. Change `Symbols.json` there and make them there, then copy the folder here. What each one means is in `data/cartridge-symbols.json`. |
| `public/cards/` | The printable cards |
| `app/components/content/` | What each block is drawn with |
| `app/assets/css/theme.css` | ac6502.org's stylesheet, an exact copy. Change it in [AC6502-WWW](https://github.com/AC6502/AC6502-WWW), then copy it here. |
| `public/images/renders/*-render-1280.webp`, `public/images/ports/`, `public/images/tour/`, `data/tours.json` | ac6502.org's renders, port drawings and tours, exact copies. AC6502-WWW's tools make them; copy them here. |
| `public/images/renders/*-keyboard.webp`, `kim-keypad.webp` | The keyboards and the keypad, cut from the full-size renders by `npm run photos` in the repository's own folder |
| `modules/updated.ts` | When each page last changed, from git |
| `modules/markdown.ts` | Listings, tables, heading addresses, the switch, and the errors above |

## Author

A.C. Wright

## License

[MIT](../LICENSE), © A.C. Wright Design. Bebas Neue and Source Code Pro are under the SIL Open Font License, and so is
Inter.
