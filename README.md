AC6502-DOCS
===========

![AC6502 Docs: the guide to the ACE, the COB, the DEV, the KIM and the VCS](site/public/images/link-card.png)

AC6502-DOCS is the guide to the AC6502 computers: setting one up, using it, and programming it in BASIC, assembly and C. It
is the source of [docs.ac6502.org](https://docs.ac6502.org), with every listing the guide shows and the tools that run them.

**[Website](https://ac6502.org)** · **[Read the docs](https://docs.ac6502.org)** · **[Printable cards](https://docs.ac6502.org/reference)**

## Found a mistake, or written a program?

- **Something is wrong, missing or hard to follow:** [open an issue](https://github.com/AC6502/AC6502-DOCS/issues/new/choose)
  and say which page.
- **You have written something for an AC6502:** [suggest it](https://github.com/AC6502/AC6502-DOCS/issues/new/choose) for the
  [Software](https://docs.ac6502.org/software) page.

## Change a page

The pages are Markdown files in [`site/content/`](site/content). Fixing a word needs nothing but GitHub's own editor and a
pull request. To see the site as you work, you need [Node.js](https://nodejs.org) 22.13 or newer:

```sh
git clone https://github.com/AC6502/AC6502-DOCS.git
cd AC6502-DOCS
npm --prefix site install
npm run dev     # the site at http://localhost:3000, reloading as you edit
```

A pull request needs no more than that: we run the checks on it. A push to `main` publishes the site, so `npm run verify` comes
first, which checks everything in about a minute.

- **[site/README.md](site/README.md):** writing a page: text for one machine or one BIOS, listings, pictures and tables.
- **[docs/CONTRIBUTING.md](docs/CONTRIBUTING.md):** how the guide should sound, adding a listing, the checks, and what to do
  after a new BIOS or emulator.

## More in this repository

| Folder | What is in it |
|---|---|
| [`site/`](site/README.md) | The site: its pages, its pictures and the printable cards |
| [`samples/`](samples/README.md) | Every listing the guide shows, and what the machine must answer |
| `data/` | The facts the tables are made from, read out of the BIOS's source and the video card's specification |
| `scripts/` | The tools that read the facts, run the samples, draw the cards and diagrams, and check it all |
| [`assets/`](assets/README.md) | The originals of the logos, the cartridge labels and the LED circuit |
| [`ACCURACY.md`](ACCURACY.md) | Every mistake found in the AC6502's documents, and how each was settled |

AC6502 is a family of five 65C02 computers: see [ac6502.org](https://ac6502.org).

## License

[MIT](LICENSE), © A.C. Wright Design.
