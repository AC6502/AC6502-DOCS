# ACCURACY.md — the discrepancy ledger

Every place where a document in this ecosystem disagrees with the machine, what
the machine actually does, how that was established, and whether it has been
fixed.

Each open item is fixed **in the repo that got it wrong**, not just worked
around in the docs.

Entries name files as they were on their date. Before 2026-12-12 the guide was in
`docs/`; now its pages are in `site/content/`, and what it serves is in `site/public/`.

## How to read an entry

**Check** is the verification method: `GREP` (read the source), `RUN` (execute
it on the emulator), `INSPECT` (`6502 dbg mem` / `disasm` / `screen`), `SCHEM`
(read the KiCad schematic).

**Status** is one of:

| Status | Meaning |
|---|---|
| `confirmed` | The discrepancy is real and verified. Awaiting a fix in its home repo. |
| `fixed` | Corrected upstream. Records the commit. |
| `open` | Suspected, not yet verified. |
| `wontfix` | Deliberate; the reason is recorded. |

**Baseline for entries from here on:** BIOS v2.0, emulator 3.2.0 on its PICOVDP
card (`--vdp picovdp`, and the RTS/CTS flow control that release leaves on),
cc65 built from HEAD (`cl65 V2.19 - Git 547d92358`). The fact base is extracted
from `AC6502-BIOS` tag **`v2.0.2`** (`bd476a8`), which reports the same version
string — and that is the ROM emulator 3.2.0 bundles, so the firmware the fact
base describes and the firmware every sample and screenshot runs are for the
first time on the 2.x line the same build. A70 is what their being different had
been hiding. Every entry
already below was recorded on BIOS v1.6 and emulator
2.7.0 or earlier, and stands as a record of that machine: entries recorded before
Phase 11 name the release they were found on, and where that matters — A31 and
A32 — the entry says so.

---

## Summary

| Status | Count |
|---|---|
| fixed | 67 |
| confirmed | 6 |
| open | 5 |
| wontfix | 6 |

**The Flash Cart adds two `wontfix` entries, A75 and A76**, both agreed across
the rollout rather than particular to one emulator: open bus on an unfitted
second chip reads `$FF` in all three, and two of the three complete a flash
program or erase instantly instead of modelling the busy window. The second is
the one worth reading — a self-programming routine that runs from the cartridge
instead of from RAM will work on those two and hang on real hardware, and this
is the only place that is written down. **All three emulators now run a flash
cart**, so both entries are measured rather than decided in advance: the
PicoCalc port and the DB Emulator each check their mapper against the rollout's
shared fixture, and both behave as this said they would. Neither has yet run one
on its own board, which is the part still outstanding.

**The move to emulator 3.2.0 and BIOS v2.0.2 closed O6 and opened three, and a
fourth turned up behind it.**
**A70** is the one that mattered: the site's interrupt sample asserted a number
the ROM had stopped producing on a serial console two BIOS tags earlier, and
only said so once the pinned emulator started carrying the ROM the fact base
describes. **A71** is the flow control that stopped needing to be asked for, and
the second setting of the same name that arrived with it. **A72** — `AC6502-ASM`'s
include having no name for `VID_BORDER` — was fixed in the same close-out, in
all five copies of the include and the C header. **O7** went red in CI a commit later, and was not the release's
doing: a one-shot `dbg wait` kept only what arrived before its match, so a case
whose pattern landed in the middle of a line lost the rest of it — which 3.1.1
did as readily as 3.2.0, on the harness as it stood before the pin moved. It is
fixed upstream in 3.2.2, which this site now pins. O6 was fixed upstream in the
release before this one.

**The frozen `v1` edition was re-read and left alone.** Every version it names
is the `v2.7.0` tag or the `/6502-EMULATOR/v2/` build, both immutable and both
still served, and nothing in it mentions a flow-control flag, `dbg info`'s
wording, `VID_BORDER` or any 2.x tag — so neither release reaches it. The one
paragraph that could have gone stale is its serial chapter's account of RTS,
which the reissued `v1.6` tag does change; but every sample, frame and
screenshot in that edition runs the 1.6 that emulator 2.7.0 bundles, which is
the build before the reissue and the machine its own README names, and the
edition never sends a reader to the BIOS repository to build a ROM. It is A69's
shape on the 1.x line, recorded here rather than unfrozen there.

**Phase 9 closed the ledger's upstream backlog.** Every confirmed item that
named a sibling repo has been fixed in that repo, one commit each, with the
source-of-truth citation in the message: `AC6502-BIOS` (A8, A21, A22, A23, A24,
A36, O2), `AC6502-ACE` (A20, A42), `AC6502-KIM` (A4), `AC6502-PRG` (A8, A33),
`AC6502-CRT` (A8, A35), `AC6502-EMULATOR` (A6, A31, A32, O5), `AC6502-DEV` (a new
one). What remains open is **A44** and **A48**, which need a camera and an ACE
respectively, plus **A26** and **O5's** documentation notes, which are
observations rather than defects.

**Phase 11 closed A31 and A32**, whose consequence lines had been waiting for
the release that carries the fix, and added two of its own from putting a live
machine on the page: **A52**, a frame that reported its own normal startup as a
permanent error, and **A53**, the reason the site sends the frame a single
keystroke instead of relying on URL parameters alone. **A54** came out of
writing the chapter rather than the site — a relative `prg=` resolves against
the emulator and not against the page framing it, which is what the plan and
`EMBEDDING.md` both implied it did.

**Phase 10 closed A1**, the oldest entry here, in the only way it could be
closed: `AC6502-ASSETS` is archived, and the README that called v1.4 current was
replaced with a notice pointing at this site before the repo went read-only.
The ledger opened on that claim and now outlives the document that made it.

Three of the phase's findings are worth reading before the entries:

- **A25 was misdiagnosed.** The BIOS README's keyword tables were never wrong.
  This repo's extractor took the *first* backticked span of a grouped row and
  gave it to every keyword on that row, so `SIN(x) / COS(x) / TAN(x)` made COS
  and TAN both read `SIN(x)`. The bug was here. See A25 below.
- **A23 was wrong about the number.** `FOR` nests **14** deep, not "at least
  16". Measured at every depth from 8 to 24, and explained by the source: a
  frame is 18 bytes on a 256-byte stack, and `BasCmdFor` has no depth guard.
- **A50 is new**, and is the RAM map in the BIOS README putting BASIC's `GOSUB`
  and `FOR` stacks at `$0400–$05FF` when `BASIC.asm` says outright that they
  live on the CPU stack.

Entries **A10–A13** were found while rewriting Phase 3 against the course
correction that followed it, and **A14–A19** in the review pass after that. Most are errors this project's **own first pass**
shipped, not inherited ones; A20 is an upstream README bug the review turned up.
All are corrected in the current pages. They are recorded here because a ledger
that only tracks other people's mistakes is not a ledger.

**A21–A26** come from Phase 4, which typed all 85 BASIC keywords into the
machine. Five are errors in the BIOS README's BASIC tables — the rank-4 source
`data/basic-keywords.json` is generated from — and A24 is documented syntax the
ROM rejects at runtime.

**A27–A34** come from Phase 5, which built the templates with two different
cc65 toolchains and drove the debugger through a real program. A27 finally
settles A7 with a measurement — a 2.19 build and a current build of the same
program are byte-identical — and A31 and A32 are upstream emulator items rather
than documentation errors.

**A35–A37** come from Phase 6, which wrote fourteen assembly programs against
the jump table. A35 is a stale address in a template comment; A36 is a real
constraint on interrupt chaining that no README states; A37 corrects where the
screen's character filtering actually happens.

**A38–A43** come from Phase 7, which opened by typing every listing on every
migrated card into the emulator — the audit O1 was raised for. Four of the five
system sheets carried the same four broken listings; one of them, the "random
maze", runs for ever and puts *nothing at all* on the screen. A42 is the
schematic disagreeing with the ACE README about nine connector designators, and
A43 is this repo's own fact base contradicting A18.

**A44** comes from Phase 8, which put the first photographs of real hardware on
the site. It is A9's problem in a second photograph — a version number visible
in a picture — and A9 itself is resolved there, as a captioned historical shot
rather than a reshoot.

**A45** comes from building a color chart for the BASIC guide, which meant
checking what `COLOR` actually does before drawing swatches for it. It turned
up a claim the chapter had backwards since the first pass of Phase 3 — one that
`docs/assembly/video.md` had already stated correctly, which is what made the
disagreement visible.

A common root cause runs through A14–A18, worth naming: **the guide was written
through the serial console, because that is the interface the harness drives.**
A person sitting at an ACE has the on-board keyboard and a VGA monitor, usually
with no serial cable attached at all — and several claims that are true over
serial are false at the machine itself.

---

## Confirmed

### A1 — `AC6502-ASSETS/README.md`: BIOS v1.4 described as current

| | |
|---|---|
| **Claim** | "BIOS reference documentation for versions v1.0–v1.4 (**v1.4 is current**)" — `README.md:55` |
| **Truth** | The BIOS is **v1.5**. |
| **Source** | `BIOS.inc:134-135` (`BIOS_VERSION_MAJOR = 1`, `BIOS_VERSION_MINOR = 5`); splash literal `-- 6502 BIOS v1.5 --` at `Kernal.asm:3059` |
| **Check** | GREP + RUN (the emulator prints the splash on boot) |
| **Status** | `fixed` |
| **Fix** | Phase 10 retired the repo. `AC6502-ASSETS` 7519e25 replaces that README wholesale with a notice pointing at this site, so the claim is gone rather than corrected — the v1.5 cards Phase 7 generated are the replacement it points to. The same commit removes the memory-map summary that carried **A4** and **A8**. |

### A2 — `AC6502-ASSETS/Documentation/ACE/ACE.html`: ROM boundary wrong

| | |
|---|---|
| **Claim** | BASIC `$C000–$E7FF`, Monitor `$E800–$FEFF` |
| **Truth** | BASIC `$C000–$EDFF` (11,776 bytes), Monitor `$EE00–$FEFF` (4,352 bytes) |
| **Source** | `BIOS.cfg` `MEMORY` block. Confirmed by INSPECT: `$EDFC–$EDFF` is `00 00 00 00` fill and `$EE00` disassembles as `JMP $EE06`, the Monitor's cold entry. |
| **Check** | GREP + INSPECT |
| **Fix** | The card is rebuilt from `data/memory-map.json` in Phase 7. |

### A3 — `ACE.html`: wrong BASIC prompt

| | |
|---|---|
| **Claim** | "showing a banner and the `READY.` prompt" |
| **Truth** | The prompt is **`OK`**. |
| **Source** | `MsgOK` at `BASIC.asm:8832` is `"OK",$0D,$0A,0`. RUN-confirmed on every boot. |
| **Check** | GREP + RUN |
| **Fix** | Phase 7. |

### A4 — `AC6502-ASSETS/README.md`: `$A000–$BFFF` called "KERNAL, 8KB"

| | |
|---|---|
| **Claim** | `$A000-$BFFF: LO System ROM (KERNAL, 8KB)` — `README.md:142` |
| **Truth** | `$A000–$B7FF` is the Kernal (6,144 bytes); `$B800–$BFFF` is the **CP437 character set** (2,048 bytes), which is a separate segment and separate content. |
| **Source** | `BIOS.cfg`: `KERNAL: start=$A000, size=$1800`, `CHARS: start=$B800, size=$0800`. INSPECT: `$B800` reads as character-pattern data, not code. |
| **Check** | GREP + INSPECT |
| **Also affects** | `AC6502-KIM/README.md#keypad-card` repeated the conflation in its overlay table: "`$A000–$BFFF` BIOS Kernal (unchanged, still callable)". Both halves *are* still readable under the overlay, so the row was not wrong about reachability — only about the name. |
| **Fix** | `fixed` — `AC6502-KIM` d88eb9a splits the row into `$A000–$B7FF` Kernal and `$B800–$BFFF` character set. The BIOS README's own ROM map already had it right. |

### A5 — PLAN.md: "51 published jump-table slots"

| | |
|---|---|
| **Claim** | PLAN.md Phase 1 task 1 and Phase 6 chapter 5 both say the Kernal publishes **51** slots. |
| **Truth** | **53** published slots (`$A000`–`$A09C`), plus **32** reserved (`$A09F`–`$A0FE`) and one pad byte at `$A0FF` — **85** in all. |
| **Source** | `Kernal.asm:30-94` (the table), `Kernal.asm:11` (the file header already says "85-slot JMP table"), `Kernal.asm:97` (`.repeat 32`). `scripts/extract-facts.mjs` asserts every slot's commented address against its position, so this cannot drift again. INSPECT: `$A09F` disassembles as `JMP $A100`, the `UnimplementedStub` RTS. |
| **Check** | GREP + INSPECT |
| **Fix** | This repo's own plan. Phases 6 and 7 must be written against `data/kernal.json`, not against the number in the plan. |

### A6 — PLAN.md and `AC6502-EMULATOR/docs/AGENTS.md`: BASIC banner version

| | |
|---|---|
| **Claim** | PLAN.md Appendix C #3 and `AGENTS.md`'s worked examples both show the banner as `6502 BASIC V2.1`. |
| **Truth** | The banner is **`6502 BASIC V2.0`**. |
| **Source** | `MsgBanner` at `BASIC.asm:8827`: `.byte $0D,$0A,"6502 BASIC V2.0",$0D,$0A,0`. RUN-confirmed. |
| **Check** | GREP + RUN |
| **Note** | The *substance* of Appendix C #3 — that the prompt is `OK` and not `READY.` — is correct; only the version number in the quoted banner is wrong. |
| **Fix** | `fixed` — `AC6502-EMULATOR` 19e3a95 corrects both transcripts (`docs/AGENTS.md` and `README.md`). |

### A7 — PLAN.md and `AC6502-ASM/README.md`: which things need a post-2.19 cc65

| | |
|---|---|
| **Claim** | PLAN.md Appendix C #4 and Phase 5 chapter 2: "The ROM **and templates** use `.setcpu "W65C02"`, which cc65 only gained in July 2025." |
| **Truth** | Only the **BIOS** does. `BIOS.asm:22` sets `.setcpu "W65C02"` and `BIOS.asm:28` raises an explicit `.error` if it is not in force. Every reader-facing source uses plain `.setcpu "65C02"`, which cc65 2.19 supports: `AC6502-PRG/Program.asm:1`, `AC6502-CRT/Cart.asm:1`, and all six `AC6502-ASM` samples. |
| **Source** | GREP across `AC6502-BIOS`, `AC6502-PRG`, `AC6502-CRT`, `AC6502-ASM` |
| **Check** | GREP |
| **Consequence** | The 2.19 trap blocks **building the BIOS**, not **building a program from a template**. Phase 5 chapter 2 has to say which is which, or it will send every reader off to build cc65 from source for no reason. `AC6502-BIOS/README.md#install-cc65-toolchain` already states it correctly and is the text to follow. |
| **Aside** | A HEAD build still reports `cl65 V2.19 - Git <sha>`, so the version string cannot answer the question. `scripts/preflight.mjs` assembles a probe using `.setcpu "W65C02"`, `wai`, `stp` and `rmb0` instead. |

### A8 — `BIOS.inc`: `USER_VARS` names a range that is not user memory

| | |
|---|---|
| **Claim** | `BIOS.inc:138`: `USER_VARS := $0400 ; $0400-$07FF`. Repeated as "User Variables" in `AC6502-ASSETS/README.md:132` and as "User Variables / BASIC workspace" in `AC6502-PRG/6502.inc`. |
| **Truth** | None of `$0400–$07FF` is free for a user program. `$0400` is `BAS_LINBUF` (raw input line), `$0500` is `BAS_TOKBUF` (tokenized scratch), and `$0600–$07FF` is `FS_SECTOR_BUF`, which **any** filesystem call clobbers. |
| **Source** | `BASIC.asm:209-210`, `BIOS.inc:120` |
| **Check** | GREP |
| **Consequence** | A reader who trusts the name will POKE into BASIC's line buffer. The genuinely free RAM is `$003A–$00FF` in zero page and everything above the program in `$0800–$7FFF`. |
| **Fix** | `fixed` in three repos. `AC6502-BIOS` bbca238 documents `USER_VARS` in `BIOS.inc` for what it is — a legacy name kept only because Wozmon builds its input buffer there — and the README's RAM map now names `BAS_LINBUF` and `BAS_TOKBUF` separately with a note that none of `$0400–$07FF` is free. `AC6502-PRG` 25869c5 and `AC6502-CRT` 672e813 reword the same line in their `6502.inc`, and qualify the zero-page line as well: `$003A–$00FF` is free for a program that has taken the machine over, which is A26's point. |

### A9 — The family hero photo shows a two-major-versions-stale banner

| | |
|---|---|
| **Claim** | `AC6502-ASSETS/Images/6502.png` — now `docs/public/images/6502.png` — is the one photograph of a real machine in the whole asset set, and PLAN.md Phase 3 chapter 1 and Appendix B both earmark it for the introduction. Its monitor reads `6502 BASIC v1.0` / `30719 BYTES FREE` / `OK`. |
| **Truth** | The banner is **`6502 BASIC V2.0`** (uppercase `V`, major version 2) and the machine reports **`30718 BYTES FREE`**. |
| **Source** | RUN: `6502 run --headless --exit-on 'OK'` prints `-- 6502 BIOS v1.5 --` / `6502 BASIC V2.0` / `30718 BYTES FREE` / `OK`. |
| **Check** | RUN |
| **Consequence** | Putting it on the intro page unedited teaches the wrong banner on the first screen a reader sees, and it is the kind of error a reader would reasonably take as authoritative — it is a photograph. |
| **Fix** | **Resolved in Phase 8**, by the third route: it runs as a captioned historical shot on `docs/family/index.md`, where "an earlier machine, before the ACE brought all of this onto one board" is the page's subject rather than a caveat on it. The caption dates the banner explicitly, so nothing about it is presented as current. Imported as `photos/family-desk.jpg`; `IMAGES.md` carries the entry. |
| **Aside** | The photo independently corroborates A3: even on that firmware the prompt was `OK`, never `READY.`. |

---

## Open

### O1 — Sample programs on the ASSETS system cards — **resolved**

| | |
|---|---|
| **Claim** | The ACE / COB / DEV / KIM / VCS reference sheets each print sample programs. |
| **Suspected** | Most of the ACE sheet's programs do not run as printed. |
| **Found** | Overstated in one direction and understated in the other. Three of the ACE sheet's five "fun to try" listings were broken, not most — but the same three appear on the COB, DEV and VCS sheets too, so the count across the set was twelve. They are **A38** (`SOUND` voice 0), **A39** (`SYS $FF00`) and **A40** (the maze that draws nothing), plus **A41** on the reference tables. The rest — the scroll loop, `PRINT JOY(1)`, `COLOR 1,6`, `PRINT 2^16`, `TIME`, `LIST`/`RUN`/`NEW`/`MEM`, and every Monitor command printed — all run exactly as the sheets claim. |
| **Status** | `fixed` — every listing on every card was typed in, and the corrected forms were typed in again. |
| **Check** | RUN |
| **Note** | None of them became a `samples/` case. A card listing is two or three lines meant to be typed at a display table, not a program a chapter walks through, and the chapters they condense already carry verified samples that do the same job properly. What the harness would have gained is a regression test on `SOUND`, `RND` and `CHR$` — and `data/basic-examples.json` already runs one for each of those. |

### O2 — The splash string is a literal, not derived from the version equates

| | |
|---|---|
| **Observation** | `Kernal.asm:3059` hard-codes `-- 6502 BIOS v1.5 --`. `BIOS.inc:134-135` separately defines `BIOS_VERSION_MAJOR`/`MINOR`, which `KernalVersion` (`$A07B`) returns. Nothing ties the two together. |
| **Status** | They agree at v1.5. This is a maintenance hazard rather than a current error: a version bump that misses `Kernal.asm` would ship a machine whose splash and whose API disagree. |
| **Mitigation here** | `data/boot.json` carries `splashMatchesVersion`, computed by the extractor, so the docs cannot quote a stale splash without the fact base saying so. |
| **Suggested upstream fix** | Build the splash from the equates, or add a `.assert` in `Kernal.asm`. Phase 9. |
| **Check** | GREP |

### O3 — `samples/lib/6502.inc` has not been diffed against the templates'

| | |
|---|---|
| **Observation** | This repo generates its own `samples/lib/6502.inc` from the BIOS source (rank 1). The `AC6502-PRG` and `AC6502-CRT` templates ship a hand-maintained `6502.inc` (rank 3) that readers actually use. Both describe the same machine and should agree. |
| **Status** | `fixed` — compared in Phase 9, and **they agree**. 204 symbols appear in both files and **not one disagrees on its value**. The template additionally carries 142 symbols the extractor does not emit (hardware constants and bit masks), and the generated file carries 53 the template does not (BASIC's own internals — `BAS_TXTTAB`, `BAS_WARM` and the like, which are not part of the published API). `AC6502-PRG/6502.inc` and `AC6502-CRT/6502.inc` are byte-identical to each other. |
| **Note** | No template bug to fix, which is the outcome worth recording: the hand-maintained include has kept up with the ROM. What the templates *did* need was a wording fix, in A8. |
| **Update, 2026-09-17** | Superseded. `samples/lib/` no longer holds a generated include: `samples/lib/6502-VDP.inc` is AC6502-ASM's own file, copied verbatim, and the extractor holds it to the fact base in both modes (every Kernal slot, `HW_*` flag, I/O register and palette row 0 color, and every RAM variable it names) instead of writing it. On the first comparison against BIOS v2.0 all 226 names it shares with the fact base agree. It names no joystick bits (`JOY_*`), which the generated file did, so `samples/assembly/stick.asm` names them itself. |
| **Check** | GREP — symbol/value pairs parsed out of all three files and compared, rather than a text diff, since the files are laid out differently. |

### O4 — The migrated cards still carry their original v1.0-era content — **resolved**

| | |
|---|---|
| **Observation** | Phase 2 moved seventeen sheets onto the shared `cards/card.css` without touching a word of their content, so A2 (BASIC/Monitor ROM boundary) and A3 (`READY.`) were still printed on `docs/public/cards/ace.html`, and the other four system cards had never been read against the fact base. |
| **Status** | `fixed`. Phase 7 rebuilt the ACE and KIM sheets from scratch and corrected the COB, DEV and VCS sheets in place. A2, A3, A38, A39, A40, A41 and A4's `$A000–$BFFF` conflation are all gone from every current card. |
| **Note** | Six of the ten current cards are now **generated** from `data/` by `scripts/build-cards.mjs`, and `npm run verify` fails if the checked-in copy has drifted from the fact base. The class of problem O4 describes — a card quietly documenting a ROM two versions old — cannot recur for those six without CI going red. |
| **Not covered** | The archived v1.0–v1.4 cards under `cards/archive/` are untouched by design. They describe the ROMs they were written for, which is the only thing they are for. |
| **Check** | GREP + RUN |

### O5 — `?NO DEVICE` cannot currently be produced with the emulator CLI

| | |
|---|---|
| **Observation** | The BASIC error `?NO DEVICE ERROR` (`BASIC.asm:7976-7981`, `ReqHw`) fires when a statement needs a card whose `HW_PRESENT` bit is clear. Storage statements (`DIR`, `LOAD "name"`, `SAVE "name"`, `DEL`, `BLOAD`, `BSAVE`, `FORMAT`) all guard on `HW_CF`. Confirmed empirically: `6502 run --headless` with **no** `--cf` flag still reports `HW=$7F` (every bit set except video) and `DIR` prints an empty `DISK 0` rather than erroring — the emulator's default headless machine profile always includes a Storage card object (`src/tests/IO/Storage.test.ts` instantiates one unconditionally), and `--cf` only attaches a backing image to it; there is no CLI flag to remove the card itself. |
| **Consequence for these docs** | [Storage](https://github.com/AC6502/AC6502-DOCS/blob/f990dd20aa1563f49b4b4fdd5fe1efc70eacecd4/docs/using/storage.md)'s `NO DEVICE` claim is GREP-sourced (the error text and the `ReqHw` guard are real and read directly from the ROM) but is **not** RUN-verified, unlike every other command in that chapter — the current tooling cannot reach the condition that would trigger it. |
| **Status** | `fixed`. Was not a documentation error — a gap in what the emulator CLI could simulate. |
| **Fix** | `fixed` — `AC6502-EMULATOR` 19e3a95 adds `--empty <cards>`, which leaves any I/O slot unpopulated: `ram1`, `ram2`, `rtc`, `storage`, `serial`, `via`, `sound`, `video`, or `io1`..`io8`. `6502 run --headless --empty storage` reports `HW=$77` and answers `DIR` with **`?NO DEVICE ERROR`**, so [Storage](https://github.com/AC6502/AC6502-DOCS/blob/f990dd20aa1563f49b4b4fdd5fe1efc70eacecd4/docs/using/storage.md)'s claim is now RUN-verifiable like everything else in that chapter. The flag generalises past this one case — `--empty sound` reaches the silent `SOUND`/`VOL` returns that A10 mistook for the default machine. |
| **Check** | GREP (the error path); RUN attempted and found not reproducible |

### A10 — This repo's own `docs/using/sound-and-video.md`: "no SID fitted"

| | |
|---|---|
| **Claim** | The first pass of the sound chapter said `SOUND`/`VOL` "runs on the default headless machine, which has no SID". |
| **Truth** | The default headless machine **does** have a SID. `MEM` reports `HW=$7F`: every bit set except video (bit 7, `$40` is `HW_SID` and it is set). With `--console video` it reports `HW=$FF`. |
| **Source** | RUN: `MEM` on a default headless boot prints ` 30718 BYTES FREE  HW=$7F`; the same on `--console video` prints `HW=$FF`. |
| **Check** | RUN |
| **Consequence** | The paragraph drew a graceful-degradation lesson from a condition that was not occurring. The underlying ROM behavior — `BasCmdSound`/`BasCmdVol` do not guard on `HW_SID` — is real, but it was not what the sample demonstrated. |
| **Fix** | Removed. The rewritten chapter teaches `SOUND` and `VOL` by playing a scale on a machine that has a sound chip, which is the machine the guide is about. |

### A11 — This repo's own `docs/getting-started/setup.md`: power inputs

| | |
|---|---|
| **Claim** | "A 5 V DC supply, barrel jack on ACE and VCS's Main Board; the COB Backplane Pro adds an onboard power switch (Rev 1.1) and its own barrel jack." |
| **Truth** | The VCS Main Board is powered over **USB-C** (`J3`, USB 2.0 Type-C receptacle), not a barrel jack — and the KIM inherits that when it is built on a Main Board. The DEV board is powered through the **Teensy's USB connector**. Only the ACE (`J16`) and the COB Backplane Pro Rev 1.1 (`J1`) take a 5 V barrel jack. |
| **Source** | SCHEM/BOM: `AC6502-VCS/README.md` connector table `J3 | USB-C`; `AC6502-ACE/README.md` `J16 | 5V DC | DC Barrel Jack`; `AC6502-COB/README.md` Backplane Pro `J1 | 5V DC | DC Barrel Jack` and `SW1 | POWER`. |
| **Check** | SCHEM |
| **Fix** | Corrected. The rewritten Setting Up chapter documents the ACE's barrel jack only; the family pages carry each machine's own arrangement. |

### A12 — This repo's own `docs/getting-started/setup.md`: controller firmware

| | |
|---|---|
| **Claim** | "ACE and VCS use an ATmega1284P running the AB Controller firmware". |
| **Truth** | Three different firmwares, one per machine. The **ACE** runs **AB Controller**; the **VCS** Input Board runs **IB Controller**; the **COB** keyboard/encoder card runs **KEH Controller**. They do similar jobs and are not the same code. |
| **Source** | `AC6502-ACE/README.md#ab-controller`, `AC6502-VCS/README.md#ib-controller`, `AC6502-COB/README.md#keh-controller`. |
| **Check** | GREP |
| **Fix** | Corrected. The ACE chapters name AB Controller only, and no page now claims a shared firmware across machines. |

### A13 — `data/systems.json`: the ACE's banked RAM and storage marked optional

| | |
|---|---|
| **Claim** | The ACE record listed **Banked RAM (AS6C4008)** and **Storage (ACE CF Adapter)** under `optional`, so the generated comparison table told a reader their ACE might not have either. |
| **Truth** | The ACE is the family's finished, fully-specified machine and ships with both. The CF Adapter being a separate small PCB, and Rev 1.0 needing the RAM Patch to latch banked SRAM reliably, are facts about *building* one — not about what a reader's machine can do. |
| **Source** | `AC6502-ACE/README.md` (ACE Board: "32KB SRAM (62256) + Optional 512K banked SRAM (AS6C4008)"; ACE CF Adapter; ACE RAM Patch) read against the intended product definition. |
| **Check** | SCHEM + editorial |
| **Fix** | Both moved into `onboard`; the two build-time caveats moved to a new `builderNotes` array, which `docs/your-ace.md` renders inside a collapsed "Building one yourself" block. |

### A14 — This repo's own docs: reset described as a cold start

| | |
|---|---|
| **Claim** | "The button is reset. It's a cold start — same as switching the machine off and on. Anything you haven't saved is gone." (`your-ace.md`, echoed in `using/keyboard.md`) |
| **Truth** | Reset is a **warm** start. It pulses the CPU's RESET line; RAM is untouched, so BASIC's warm-start magic (`BAS_WARM`, `$036F` = `$A5`) still stands and `BasEntry` takes the `@Warm` path — banner skipped, program and variables intact. A cold start needs the power switch. |
| **Source** | `BASIC.asm:374-383` (`BAS_WARM` compare, `@Warm` branch); `KernalInitImpl` does not clear `$036F`. RUN: type a program, `6502 dbg reset --warm`, then `LIST` — the program is still there and `PRINT A` returns the pre-reset value. A cold reset clears it. Corroborated by `AC6502-EMULATOR/README.md`, which documents its **↺** button as "pulses the CPU RESET line only; RAM is preserved, mirroring the hardware reset button (a BASIC session survives)" against **⏻** "Power Cycle — cold boot that zeroes RAM". |
| **Check** | GREP + RUN |
| **Consequence** | Backwards advice: readers were told to expect to lose work on reset, when reset is in fact the safe way out of a wedged program. |
| **Fix** | Both chapters now teach reset as memory-preserving and name the power switch as the cold start. |

### A15 — This repo's own docs: the ACE's keyboard treated as an accessory

| | |
|---|---|
| **Claim** | Setting Up offered "two sockets" — PS/2 or an 8×8 matrix header — as the way to get a keyboard, and the keyboard chapter opened on "two keyboards, one input path". |
| **Truth** | The ACE **has a keyboard**. 67 Cherry MX switches are soldered to the board in a full typing layout, and that is the shipped configuration. The PS/2 socket and the matrix header are alternatives a builder uses when enclosing the board — in which case the on-board switches simply aren't fitted. |
| **Source** | SCHEM/BOM: `AC6502-ACE/README.md` switch rows total 67 Cherry MX switches (54 × 1.00u, 5 × 1.25u, 2 × 1.50u, 1 × 1.75u CAPS LOCK, 1 × 2.00u BACKSPACE, 3 × 2.25u, 1 × 6.25u SPACE); the Rev 1.0 and Rev 1.1 schematics both carry 70 `Switch:` symbols. |
| **Check** | SCHEM |
| **Fix** | Setting Up's keyboard step is now "nothing to do", with the two builder routes in a collapsed block. The keyboard chapter opens on the board's own keys. |

### A16 — This repo's own `docs/using/keyboard.md`: "leave Caps Lock on"

| | |
|---|---|
| **Claim** | "BASIC works in upper case… Leave Caps Lock on and stop thinking about it", followed by an example contrasting `print` with `PRINT`. |
| **Truth** | The AB Controller emits **upper case unconditionally** — Shift affects symbols and numbers only, never letters — and Caps Lock is explicitly an ignored key that "produces no output and tracks no state". There is nothing to leave on, and lower case cannot be typed at the machine at all, which makes the `print` example unreachable. Lower case only enters over the serial line. |
| **Source** | `AC6502-ACE/Firmware/AB Controller/README.md`: "Always Uppercase Letters: Letters are always output as uppercase ASCII regardless of modifiers"; "Ignored Keys: Caps Lock, Menu/GUI, Alt, Fn — produce no output and track no state"; modifier precedence at §"Ctrl / Shift". |
| **Check** | GREP |
| **Fix** | Rewritten: the ACE types capitals, period; Caps Lock does nothing; mixed case is a serial-only capability, noted in a collapsed block. |

### A17 — This repo's own docs: `PRINT CHR$(219)` for a solid block

| | |
|---|---|
| **Claim** | "`PRINT CHR$(n)` puts character number `n` on the screen; try `PRINT CHR$(219)` for a solid block" (`sound-and-video.md`), plus "codes you can send yourself from a program with `PRINT CHR$(n)` to move the cursor around" (`keyboard.md`). |
| **Truth** | Neither works. `VideoChrout` passes `$20–$7E` through to the screen, honors exactly four control codes (CR, LF, backspace, bell), and **discards everything else** — including every code `>= $7F`, which is the entire upper half of CP437. There is no cursor movement by control code. Reaching the box-drawing glyphs needs `VideoChroutRaw` (`$A02A`), which is an assembly-level call. |
| **Source** | `Kernal.asm:345-370` (`VideoChroutImpl`: `cmp #$7F / bcc @PrintChar`, then "`>= $7F` (DEL and above) — discard", with the source comment "User programs wanting raw glyph output should use VideoChroutRaw"). RUN: `PRINT CHR$(219); CHR$(176); CHR$(1); CHR$(3); "END"` on a video console puts only `END` on the screen. |
| **Check** | GREP + RUN |
| **Fix** | Both passages rewritten to say what `PRINT` can and cannot reach, and to point at the raw routine for the upper half of the set. |

### A18 — This repo's own `docs/using/monitor.md`: `G FF00` for Wozmon

| | |
|---|---|
| **Claim** | The Wozmon easter egg is reached with `G FF00`. |
| **Truth** | `G FF00` prints Wozmon's `\` prompt and then accepts no input — the machine is effectively hung. `MonCmdGo` executes `sei` before its `RTI`, so interrupts are off, so the keyboard and serial receive interrupts never deliver a character to Wozmon's polling loop. **`J FF00`** works: `MonCmdJsr` uses the RTS trick with no `sei`, leaves interrupts alone, and returns to the Monitor on `RTS`. |
| **Source** | `Monitor.asm` `MonCmdGo` (`sei` … `rti`) versus `MonCmdJsr` (push return address … `jmp (BRK_PCL)`). RUN: after `G FF00` the prompt appears and `FF00.FF07` produces nothing; after `J FF00` the same input returns `FF00: A9 1B C9 08 F0 18 C9 1B`. |
| **Check** | GREP + RUN |
| **Fix** | The chapter now uses `J`, explains `G` versus `J` where the commands are introduced, and carries a warning box about the `G FF00` trap. |

### A19 — This repo's own `docs/using/emulator.md`: drag-and-drop loading

| | |
|---|---|
| **Claim** | "Drag a `.prg` or `.bas` file onto the window", and the desktop app "remembers your settings" as a differentiator. |
| **Truth** | There is no drag-and-drop. Loading is done from the primary toolbar (Load ROM / Load Cartridge / Load Program buttons) or from the Settings panel's file rows, each with a **✕** to unload. The chapter also missed the **Clipboard** paste button, which is the app's answer to ⌘V being captured as emulated keystrokes — directly relevant to the "paste a listing in" advice in the serial chapter. |
| **Source** | `AC6502-EMULATOR/README.md` §"Controls → Primary Toolbar" and §"Settings Panel". |
| **Check** | GREP |
| **Fix** | The chapter now documents the real toolbar, the paste button, the Settings file rows, and fullscreen. |

### A20 — `AC6502-ACE/README.md`: switch reference designators disagree with the schematic

| | |
|---|---|
| **Claim** | The ACE README names the reset button **SW70** (§Hardware, "Manual reset button (SW70)"), and its BOM lists `SW68 = POWER`, `SW69 = IO ENABLE`, `SW70 = RESET`. |
| **Truth** | Both the Rev 1.0 and Rev 1.1 schematics give `SW17 = RESET` (a push switch inside the keyboard's numbering, sitting above <kbd>Esc</kbd>), `SW68 = ALT`, `SW69 = POWER` (SPDT), `SW70 = IO ENABLE` (`Switch:SW_DIP_x08`). The README's three designators are each shifted, and `SW70` names a different part entirely. |
| **Source** | SCHEM: `Hardware/ACE Board/Rev 1.0/ACE Board.kicad_sch` and `Rev 1.1/*.kicad_sch`, symbol Reference/Value pairs. The DIP switch's eight positions carry the labels `$8000`, `$8400`, `$8800`, `$8C00`, `$9000`, `$9400`, `$9800`, `$9C00` — one per I/O slot. |
| **Check** | SCHEM |
| **Consequence** | Anyone cross-referencing the README against the board or the schematic is sent to the wrong part. Schematics outrank READMEs, so the README is the thing to fix. |
| **Fix** | `fixed` — `AC6502-ACE` 2b8d717. The audit went further than this entry: the schematic numbers RESET as **SW17**, a push button inside the keyboard's own numbering, which shifts *every* designator from SW15 up by one, so the BOM's size groupings were wrong too (CAPS LOCK is SW32 not SW31, SPACE is SW62 not SW61, the 2.25u group is SW42/SW45/SW50). All of it was re-derived from the schematic's Footprint properties rather than transcribed. These docs continue to name no designator — "just above the Esc key" is more use to a reader anyway. |

> **Superseded by A78.** The README was right about the board and this entry was wrong: the schematic it trusted had drifted from the silkscreen. On Rev 1.0, `SW70` is RESET, `SW69` is IO ENABLE and `SW68` is POWER.

### A21 — `AC6502-BIOS/README.md`: BASIC numbers documented as six significant digits

| | |
|---|---|
| **Claim** | The BASIC section of the BIOS README describes numbers as "5-byte / 40-bit floats, ~±1.7 × 10³⁸, **six significant digits**". |
| **Truth** | Nine. `PRINT 1 / 3` gives ` .333333333`, `PRINT SQR(2)` gives ` 1.41421356`, `PRINT 1 / 7` gives ` .142857143`. The range is right; the precision is not. |
| **Source** | RUN, at the `OK` prompt on a v1.5 machine. |
| **Check** | RUN |
| **Consequence** | A programmer trusting six digits would round away three digits of real precision. |
| **Fix** | `fixed` — `AC6502-BIOS` bbca238 says nine and shows the two examples. `data/basic-keywords.json` now carries nine as well. |

### A22 — `AC6502-BIOS/README.md`: variable names documented as single-letter

| | |
|---|---|
| **Claim** | "Single letter A-Z (numeric) and A$-Z$ (string); each may also be DIMed as a 1-D array". |
| **Truth** | Names may be any length, of letters and digits, and **the first two characters are significant** — the ordinary Microsoft BASIC rule. `AB = 3` leaves `A` at 0 and `AB` at 3. `COUNT = 7 : COURSE = 9 : PRINT COUNT` prints ` 9`, because both are `CO`. |
| **Source** | RUN. |
| **Check** | RUN |
| **Consequence** | Understated by a long way: the README describes 26 numeric variables where the machine offers hundreds, and it gives no warning about the collision rule that comes with them — or about names containing a keyword (`SCORE` contains `OR` and will not parse). |
| **Fix** | `fixed` — `AC6502-BIOS` bbca238 states the real rule, the two-character collision and the buried-keyword trap in a callout of its own. [Numbers and variables](https://github.com/AC6502/AC6502-DOCS/blob/f990dd20aa1563f49b4b4fdd5fe1efc70eacecd4/docs/basic/numbers-and-variables.md) already had all three. |

### A23 — `AC6502-BIOS/README.md`: FOR/NEXT nesting documented as 8 levels

| | |
|---|---|
| **Claim** | "FOR/NEXT supports up to 8 nested loops." |
| **Truth** | **14.** Nine nested loops around a counter produce 2⁹ = 512 iterations with no error; fourteen run to completion; fifteen and beyond do not. |
| **Source** | RUN, at every depth from 8 to 24 — a program of *n* nested `FOR`s each closed by its own `NEXT`. Depths 8–14 print their end marker; 15, 16, 17, 20 and 24 all fail, and they fail at the **fifteenth** `NEXT` whatever the depth, which is what pins the ceiling at 14. |
| **Check** | RUN + GREP |
| **Correction** | **This entry was wrong when it was written**, and in the more dangerous direction: it said "at least 16" on the strength of a single sixteen-deep program that appeared to pass. Re-running it under Phase 9 with a counter variable outside the loop set showed it had never been printing anything — the original test's counter was `N`, which was also one of its sixteen loop variables. |
| **Why 14** | `BASIC.asm:7650-7678` pushes an 18-byte frame per `FOR` — `TXTPTR`, `CURLIN`, the 5-byte limit, the step sign, the 5-byte step, the variable address, and the `$81` tag. Fourteen of those is 252 bytes, and page 1 is 256. |
| **The real finding** | Not the number — the failure mode. `BasCmdGosub` guards its push against `GOSUB_STACK_MIN` and raises `OUT OF MEMORY` when it would overflow; **`BasCmdFor` has no such guard**. The fifteenth frame silently overwrites the bottom of the stack, and the error surfaces later, at that loop's `NEXT`, as `?NEXT WITHOUT FOR ERROR` — naming a line that is correct. |
| **Fix** | `fixed` — `AC6502-BIOS` bbca238 documents 14, the frame size, the missing guard and the misleading error. [Loops](https://github.com/AC6502/AC6502-DOCS/blob/f990dd20aa1563f49b4b4fdd5fe1efc70eacecd4/docs/basic/loops.md) carries the same in a `::: tip`, framed as something you meet by accident or not at all. |

### A24 — `AC6502-BIOS/README.md`: `NEXT` documented with a comma list it does not accept

| | |
|---|---|
| **Claim** | Syntax given as `NEXT [var [, var ...]]`. |
| **Truth** | One variable only. `NEXT J, I` runs the inner loop's first iteration and then fails with `?NEXT WITHOUT FOR ERROR`, at the comma. Bare `NEXT` and `NEXT J` both work. |
| **Source** | RUN: a two-deep nest closed with `NEXT J, I` prints ` 1 1 1 2` then `?NEXT WITHOUT FOR ERROR IN 40`. |
| **Check** | RUN |
| **Consequence** | The most consequential of this batch: it is documented syntax that fails at runtime, in the middle of a loop, with an error naming a cause that isn't the real one. |
| **Fix** | `fixed` — `AC6502-BIOS` bbca238 gives the syntax as `NEXT [var]` and says in the same row that the comma form fails at runtime, and where. The guide already taught one `NEXT` per loop; `data/basic-examples.json` pins it with a running case. |

### A25 — `AC6502-BIOS/README.md`: seven keyword syntax lines copied from the wrong entry

| | |
|---|---|
| **Claim** | `data/basic-keywords.json` gave: `COS` → `SIN(x)`, `TAN` → `SIN(x)`, `RIGHT$` → `LEFT$(s$,n)`, `MAX` → `MIN(a,b)`, `BSAVE` → `BLOAD <addr>,"name"`, `SAVE` → `LOAD "name"`, and `INPUT` → `INPUT ["prompt"{;` (truncated). Phase 4 read this as seven syntax lines copied from the neighbouring entry and not edited, and recorded it as a bug in the BIOS README. |
| **Truth** | **The README was never wrong. This repo's extractor was.** The README groups related keywords on one row — ``​`SIN(x)` / `COS(x)` / `TAN(x)`​`` in one cell, ``​`LOAD "name"` / `SAVE "name"`​`` in another — and `readmeBasicForms` took `firstSpan()` of the syntax cell and gave it to *every* keyword the row named. Six of the seven are that. The seventh, `INPUT`, is the same function truncating at an escaped pipe: the README writes the literal `|` in `INPUT ["prompt"{;`&#124;`,}] var [, var ...]` as `&#124;`, which splits one logical span into two, and the first of them ends at the semicolon. |
| **Source** | GREP. `AC6502-BIOS/README.md` has not been touched since 2026-07-31, before Phase 4 ran, so the text Phase 4 read is the text there now — and it gives `SIN(x) / COS(x) / TAN(x)`, `MIN(a,b) / MAX(a,b)`, `BLOAD <addr>,"name" / BSAVE <addr>,<len>,"name"` and the full `INPUT` line, all correct. |
| **Check** | GREP + RUN |
| **Consequence** | The ledger accused the wrong repo, and would have had Phase 9 "fix" a README that was right. It is also the one class of error the fact base is supposed to prevent: a generated file was wrong, the hand-authored `data/basic-examples.json` was right, and the disagreement was read as the *source* being wrong rather than the *extraction*. |
| **Fix** | `fixed` in this repo. `scripts/lib/markdown.mjs` gains `spans()` and `cellText()`; `readmeBasicForms` pairs spans to names positionally when the counts line up and falls back to the whole decoded cell when they do not, which also reassembles `INPUT`. All seven now extract correctly. `data/basic-examples.json` remains the hand-authored, machine-checked source [the reference](https://github.com/AC6502/AC6502-DOCS/blob/f990dd20aa1563f49b4b4fdd5fe1efc70eacecd4/docs/basic/reference.md) prints. |

### A26 — Zero page `$003A` is not free while BASIC is running

| | |
|---|---|
| **Observation** | The memory map describes 198 bytes of zero page from `$003A` as available to user code. From BASIC that is not true of `$003A` itself: `POKE 58, 96` does not stick — `PEEK(58)` still reads 58 immediately afterwards — and `SYS 58` lands somewhere unintended. |
| **Truth** | The range is free for a machine-code program that has taken the machine over, which is the context the map is written for. It is *not* free underneath a running BASIC, which uses that space as it interprets. |
| **Status** | Not a contradiction, but a claim that reads as more general than it is. |
| **Consequence for these docs** | The BASIC guide never points `POKE`, `SYS` or `WAIT` at zero page; it uses 2560 (`$0A00`) for scratch and says plainly that it is only safe for a short program. Phase 6 should state the qualifier where it documents the zero-page map. |
| **Check** | RUN |

### A27 — A 2.19 build of the templates is byte-identical to a HEAD build

| | |
|---|---|
| **Observation** | A7 established that only the BIOS needs a post-2.19 cc65. Phase 5 settled the remaining question — what a reader on 2.19 gives up — by building the actual 2.19 release from its source tarball into a throwaway prefix and running both toolchains over the same program. |
| **Truth** | Nothing, until the program uses an instruction the plain 65C02 lacks. `samples/crossdev/countdown.asm` assembled with the 2.19 release and with `cl65 V2.19 - Git 547d92358` produces **byte-identical** output (49 bytes, `cmp` clean). The same 2.19 toolchain fails on the ROM at `BIOS.asm(22): Error: CPU not supported`. |
| **Source** | Built `cc65-2.19` from `github.com/cc65/cc65` tag `V2.19` (`make bin`, `mkdir -p lib`, `make none`, install to a scratch prefix — the recipe in `AC6502-BIOS/README.md`, which this exercise also confirms works as written). |
| **Check** | RUN |
| **Status** | `confirmed` — refines A7 with the measurement it was missing. |
| **Consequence** | `docs/crossdev/cc65.md` tells a reader to install whatever their package manager has, and to go and get a newer toolchain only when they want to build the ROM. |

### A28 — `cl65 --version` cannot identify a cc65 build, in either direction

| | |
|---|---|
| **Observation** | A7's aside recorded that a HEAD build reports `V2.19`. The 2.19 release is worse: built from its own tarball it reports **`ca65 V2.18 - N/A`**. |
| **Truth** | The version string is derived at build time and identifies neither release nor capability. The only reliable test is to assemble a probe: `printf '.setcpu "W65C02"\n wai\n' \| ca65 -o /dev/null /dev/stdin`. |
| **Check** | RUN |
| **Status** | `confirmed` |
| **Consequence** | Documented on the page as "don't trust the version string", with both observed strings in a table. `scripts/preflight.mjs` already probes rather than parsing. |

### A29 — `cl65 -Ln` silently writes an empty label file without `-g`

| | |
|---|---|
| **Observation** | `cl65 -t none -C 6502.cfg -Ln out.lbl -o out.prg src.asm` exits 0 and produces a **zero-line** `out.lbl`. Adding `-g` to the same command produces 218 lines. Nothing warns. |
| **Truth** | Upstream cc65 behavior, not a bug in this ecosystem — but a reader following the templates has no reason to expect it, and the symptom is a debugger that claims every symbol is missing. |
| **Check** | RUN |
| **Status** | `wontfix` — upstream cc65 behavior, documented rather than worked around. |
| **Consequence** | Both `docs/crossdev/makefile.md` and `docs/crossdev/debugging.md` state that `-g` is required for `-Ln`. |

### A30 — A `=` constant never reaches the label file; `:=` does

| | |
|---|---|
| **Observation** | `Counter = $40` in a source built with `-g -Ln` does not appear in the label file, and `6502 dbg sym resolve Counter` answers `no symbol named "Counter"`. `Counter := $40` appears as `al 000040 .Counter`, and `dbg mem Counter` and `dbg disasm` then both name it. |
| **Truth** | ca65 treats the two assignments differently — `:=` defines an address-typed symbol, which is what the VICE label format carries. |
| **Check** | RUN |
| **Status** | `wontfix` — ca65 semantics, documented rather than worked around. |
| **Consequence** | `samples/crossdev/countdown.asm` uses `:=` and says why in a comment; `docs/crossdev/debugging.md` carries it as a warning block. |

### A31 — A breakpoint condition naming an unknown symbol is always true

| | |
|---|---|
| **Observation** | `6502 dbg break CountLoop --condition '[NOSUCHSYMBOL] == 99'` is accepted without complaint and fires on the **first** hit. Compare `--condition 'A == $FF'`, which correctly never fires, and `'[Counter] == 3'`, which correctly fires on the eighth iteration. |
| **Truth** | An unresolved identifier makes the expression evaluate true rather than raising an error at `bp.set` time or when it is evaluated. `DEBUG-PROTOCOL.md` documents that "bare identifiers resolve as symbols" but not what happens when one doesn't. |
| **Source** | Emulator 2.5.1, `6502 dbg break … --condition` |
| **Check** | RUN |
| **Status** | `fixed` — `AC6502-EMULATOR` 19e3a95. The breakpoint still fires, which is deliberate; what it no longer does is fire *silently*. The evaluation error is carried on `BreakpointHit` and `StopReason`, so the stop now reads `breakpoint #1 at $A000 (condition could not be evaluated: unknown name "NOSUCHSYMBOL")` and the debug protocol reports it too. Verified against this entry's exact reproduction. |
| **Consequence** | Closed in Phase 11. The warning in `docs/crossdev/debugging.md` stays — the breakpoint still fires on the first hit, which is deliberate — but it now shows the stop line that says why, rather than telling the reader they will get no explanation. 2.5.1 was the release a reader could actually get when this was written; 2.6.0 is the first one carrying the fix. |

### A32 — `6502 dbg mem fill` refuses `0` and every hex form

| | |
|---|---|
| **Observation** | `mem fill $0400 16 0` → `value: expected a positive number, got "0"`. Same for `0x00` and `$EA`. `mem fill $0400 8 255` works. The sibling command `mem write` accepts a hex byte string (`DEADBEEF`) happily. |
| **Truth** | The argument is validated as a *positive* number and parsed as decimal only, which rules out the most common fill value of all — zero — and every notation the rest of the CLI accepts for a byte. |
| **Source** | Emulator 2.5.1 |
| **Check** | RUN |
| **Status** | `fixed` — `AC6502-EMULATOR` 19e3a95 adds a `parseByte` that takes `$EA`, `0xEA` and decimal across `$00-$FF`, zero included, and `mem fill` uses it. Verified: `mem fill $0400 16 0`, `$EA` and `0x00` all work, and `256` and `ZZ` are refused with the range in the message. |
| **Consequence** | Closed in Phase 11. The workaround is gone from `docs/crossdev/debugging.md`: `mem fill` now takes `0`, `$EA` and `0x00`, and the chapter says so and shows one. Verified again on 2.6.0, which is the release this site is written against and the first one a reader can get the fix in. |

### A33 — `AC6502-PRG/Makefile`: `clean` fails on a clean tree and misses one artefact

| | |
|---|---|
| **Observation** | `make cf` copies the program to its 8.3 name (`PROGRAM.PRG`) before adding it to the image, and `clean` does not remove that copy. Separately, `clean` uses `rm` without `-f`, so running it twice stops with an error the second time. |
| **Truth** | Both are small template warts rather than wrong documentation. |
| **Status** | `fixed` — `AC6502-PRG` 25869c5. `clean` is one `rm -f` line covering the 8.3 copy as well, and `.PHONY` lists every target rather than two. `AC6502-CRT` 672e813 got the same treatment. |
| **Consequence** | `docs/crossdev/makefile.md` shows the corrected `clean` line and a `.PHONY` list, framed as housekeeping the reader adds. |

### A34 — `AC6502-PRG/README.md` and `AC6502-CRT/README.md` still say `brew install cc65`

| | |
|---|---|
| **Claim** | Both templates' prerequisites read `brew install cc65` with no version qualification; `AC6502-ASM/README.md` is the instance PLAN.md Appendix C #4 already records. |
| **Truth** | For these two repos the plain install is **correct** — A27 shows 2.19 builds both templates byte-identically. The line is not wrong; it is merely silent about the one case (building the ROM) where it isn't enough. |
| **Status** | `wontfix` for the templates, other than an optional pointer to the BIOS README's fuller explanation. Recorded so Phase 9 does not "fix" three READMEs into telling every reader to build cc65 from source. |

### A35 — `AC6502-CRT/Cart.asm`: `KernalInit` documented at the wrong address

| | |
|---|---|
| **Claim** | The template's header comment reads `KernalInit ($A072) initializes all hardware`. |
| **Truth** | `KernalInit` is slot 40, at **`$A078`**. `$A072` is `StWaitReady`. The same repo gets it right everywhere else — `6502.inc:416`, `README.md:14` and `README.md:34` all say `$A078` — so this is one stale comment, not a wrong build. |
| **Source** | `Kernal.asm` jump table; `AC6502-CRT/6502.inc` |
| **Check** | GREP |
| **Status** | `fixed` — `AC6502-CRT` 672e813. Cart.crt rebuilds byte-identically, the comment being the only change. |
| **Consequence** | Harmless in practice: the code calls the symbol, not the number. But a reader copying the comment into their own cartridge would call the CompactFlash wait routine at power-on and wonder why the machine hangs on a machine with no card. `docs/assembly/cartridges.md` never prints a jump-table address. |

### A36 — A chained IRQ handler must not push anything

| | |
|---|---|
| **Observation** | The Kernal's IRQ handler decides whether it was entered by `BRK` or by hardware by reading the saved processor status off the stack at a **fixed depth** (`tsx` then `lda $104,x`, past the A/Y/X it has just pushed). A handler installed in front of it via `IRQ_PTR` that pushes anything before its `jmp (Chain)` shifts that read onto the wrong byte. |
| **Truth** | Chaining works only if the new front of the chain leaves the stack exactly as the processor left it — so it either uses instructions that touch no register (`inc`, `dec`, `stz` on absolute addresses) or restores everything it used before handing over. Nothing in the BIOS README says so. |
| **Source** | `Kernal.asm` IRQ handler; confirmed by a chained counting handler that reports six interrupts for six typed characters |
| **Check** | RUN |
| **Status** | `fixed` — `AC6502-BIOS` bbca238 adds a *Chaining an IRQ Handler* section next to the cartridge vectors, quoting the `tsx` / `lda $104,x` that makes the constraint real and giving both ways out: touch no register, or replace the vector and end in `rti`. |
| **Consequence** | `docs/assembly/interrupts.md` states it as a warning and the chapter's program is one `inc` long on purpose. The alternative — replacing the vector outright and ending in `rti` — is documented alongside it. |

### A37 — "The screen drops codes above 126" is a property of `Chrout`, not of the screen

| | |
|---|---|
| **Claim** | This project's own *Write from the seat* table said that, at the ACE, "the screen drops every code above 126 and all but four control codes". |
| **Truth** | The filtering is in `Chrout`'s video path, which discards `$7F` and above and every control code except CR, LF, backspace and bell. The screen itself displays all 256 characters perfectly well — `VideoChroutRaw` puts any code on it, which is how a program draws with the box-drawing set. |
| **Source** | `Kernal.asm` video Chrout implementation; confirmed by a program that draws a double-line box and centered title on a video machine |
| **Check** | RUN |
| **Status** | `confirmed` — the shorthand is right about what a reader sees from `PRINT` and wrong about why, which matters as soon as anyone writes to the screen directly. |
| **Consequence** | `docs/assembly/console.md` states the boundary precisely and `docs/assembly/video.md` draws with `VideoChroutRaw`. The user's guide's phrasing stands: from BASIC, the effect is exactly as described. |

### A38 — Every system card plays a note on voice 0, which is not a voice

| | |
|---|---|
| **Claim** | `SOUND 0,440,50` "plays a 440 Hz tone" — printed on the ACE, COB, DEV and VCS sheets. |
| **Truth** | `?ILLEGAL QUANTITY ERROR`. `SOUND` takes **voice 1 to 3**; there is no voice 0. `SOUND 1,440,50` works. |
| **Source** | RUN, at the `OK` prompt. `data/basic-examples.json` gives the syntax as `SOUND voice, freq, dur` with voice 1–3. |
| **Check** | RUN |
| **Consequence** | The one listing on those sheets a reader is most likely to try first — "make some noise" — errors out. It is also the only one whose failure gives no clue what to change. |
| **Fix** | Corrected on all four cards. The Kernal's own `SidPlayNote` numbers voices 0–2, which is where the off-by-one presumably came from; BASIC adds one. |

### A39 — `SYS $FF00` is a syntax error

| | |
|---|---|
| **Claim** | The ACE and COB sheets reach the Wozmon easter egg with `SYS $FF00`. |
| **Truth** | `?SYNTAX ERROR`. This BASIC has no `$` hex literal — `HEX()` formats hex for *output* only. **`SYS 65280`** works, and lands in an interactive Wozmon: `FF00.FF07` then answers `FF00: A9 1B C9 08 F0 18 C9 1B`. |
| **Source** | RUN: `PRINT $FF00` and `SYS $FF00` both fail; `PRINT HEX(65280)` prints `$FF00`. |
| **Check** | RUN |
| **Fix** | Corrected on both cards. Note this is the *opposite* of A18: from BASIC, `SYS` reaches Wozmon and it works, because `SYS` does not turn interrupts off the way the Monitor's `G` does. |

### A40 — The "random maze" one-liner draws nothing at all

| | |
|---|---|
| **Claim** | The ACE and COB sheets offer `10 PRINT CHR$(INT(RND(1)*2)+177);` / `20 GOTO 10` as "fills the screen with a maze pattern". |
| **Truth** | It fills the screen with nothing. `CHR$(177)` and `CHR$(178)` are `$B1` and `$B2`, and `Chrout`'s video path discards everything from `$7F` up (A17, A37). The program runs for ever on a blank screen. |
| **Source** | RUN on `--console video`: after 8 M cycles the screen still shows only the three typed lines. Confirmed against `PRINT CHR$(177); CHR$(178); "END"`, which prints `END`. |
| **Check** | RUN |
| **Consequence** | The worst of this batch. It does not error, so there is nothing to look up; the machine simply appears to have hung. On a card handed to someone at a display table, that reads as a broken computer. |
| **Fix** | Replaced with `10 PRINT CHR$(47 + 45 * INT(RND(1) * 2));` — `/` and `\`, both inside the printable range, which is the C64 maze trick done with characters this machine will actually pass. RUN-verified: it fills the screen. |

### A41 — `?` is not a `PRINT` abbreviation here

| | |
|---|---|
| **Claim** | Four system sheets head their BASIC table with `PRINT / ?`. |
| **Truth** | `? "SHORTHAND"` gives `?SYNTAX ERROR`. The tokenizer has no `?` entry: `data/basic-keywords.json` lists 85 keywords and `?` is not among them. |
| **Source** | GREP (the token table) + RUN |
| **Check** | GREP + RUN |
| **Consequence** | Inherited Commodore muscle memory. Mild, but it teaches a keystroke that fails, and `?` is what the machine puts in *front of* an error — so a reader who tries it sees `?SYNTAX ERROR` and may not realize the first character is the machine's, not theirs. |
| **Fix** | The cards say `PRINT`. |

### A42 — `AC6502-ACE/README.md`: nine connector designators are shifted

| | |
|---|---|
| **Claim** | The ACE README's connector table gives `J14 = AUDIO R`, `J15 = AUDIO`, `J16 = 5V DC`, `J17 = CART`, `J18 = BUS`, `J19 = VCC`, `J20 = POWER LED`, `J21 = STORAGE`, `J22 = KEYBOARD`. |
| **Truth** | Both the Rev 1.0 and Rev 1.1 schematics give `J14 = KEYBOARD`, `J15 = AUDIO R`, `J16 = AUDIO`, `J17 = 5V DC`, `J18 = CART`, `J19 = BUS`, `J20 = VCC`, `J21 = POWER LED`, `J22 = STORAGE`. `J1`–`J13` agree. |
| **Source** | SCHEM: `Hardware/ACE Board/Rev 1.0/ACE Board.kicad_sch` and `Rev 1.1/*.kicad_sch`, Reference/Value pairs on every connector symbol. |
| **Check** | SCHEM |
| **Consequence** | The same class of error as A20, which found the switch designators shifted — and it means A11's citation of "`J16` `5V DC`" from the README named the wrong part. The barrel jack is **`J17`**. Anyone cross-referencing the README against the board from `J14` up is sent one connector out. |
| **Fix** | `fixed` — `AC6502-ACE` 2b8d717 renumbers all nine. [Connectors](https://github.com/AC6502/AC6502-DOCS/blob/f990dd20aa1563f49b4b4fdd5fe1efc70eacecd4/docs/reference/connectors.md) and `docs/public/cards/connectors.html` were already built from the schematic, so nothing on the site changes. |

> **Superseded by A78.** The README was right about the board and this entry was wrong: the schematic it trusted had drifted from the silkscreen. A11's citation of `J16` for the barrel jack was correct.

### A43 — `data/monitor-commands.json` reached Wozmon with `G`, which A18 had already disproved

| | |
|---|---|
| **Claim** | The extractor wrote `wozmon.fromMonitor: "G FF00"`. |
| **Truth** | A18 established in Phase 3 that `G FF00` hangs and `J FF00` works. The fact base was never corrected, so it still held the disproved form. |
| **Source** | `scripts/extract-facts.mjs`, `extractMonitorCommands` |
| **Check** | GREP |
| **Consequence** | Nothing shipped it — the Monitor chapter was written by hand and got it right. But Phase 7 generates the Monitor card *from this file*, so it would have reprinted the trap on a card meant to be trusted at the keyboard. Worth recording as the case for generating cards: the error surfaced the moment something started reading the field. |
| **Fix** | Corrected in the extractor, with the reason in a comment, and re-extracted. |

---

### A44 — The ACE's photograph shows a `BIOS V1.0` label on a v1.5 machine

| | |
|---|---|
| **Claim** | `AC6502-ACE/Images/6502-ACE.png` — imported here as `photos/ace.jpg` and `photos/ace-board.jpg`, and used as the site's first and most prominent image — is a photograph of a complete ACE. |
| **Truth** | It is, and the board is right in every respect the chapters point at. But the EPROM in the ZIF socket carries a hand-written label reading `BIOS V1.0`, legible at the size the Welcome page shows it, on a site whose every other statement is about **v1.5**. |
| **Source** | The photograph itself, at full size; `BIOS.inc` for the version the site documents. |
| **Check** | INSPECT |
| **Consequence** | Small but real, and the same class as A9: a reader who looks closely gets a version number the rest of the site contradicts. It is a sticker on a socketed chip rather than anything about the design, so no claim in the guide depends on it. |
| **Fix** | No caption on any page reads a version off the photograph, and none refers to the ROM label. Resolving it properly means re-shooting the board with a v1.5 chip in the socket — a Phase 9 item for `AC6502-ACE`, because the photograph lives in that repo and fixing it there fixes it everywhere. |

### A45 — `docs/basic/sound-and-video.md`: "colors don't apply retrospectively"

| | |
|---|---|
| **Claim** | "Colors don't apply retrospectively — text already on the screen keeps the colors it was printed in." |
| **Truth** | The opposite. The TMS9918's text mode has **one** foreground/background pair for the entire screen (`VideoSetColor` writes a single register), not one per character. Changing `COLOR` repaints everything already on the screen instantly — the `OK` prompt and every earlier line included — not just what gets printed next. |
| **Source** | `Kernal.asm` `VideoSetColorImpl` (GREP); confirmed by RUN: `COLOR 1,15` then `PRINT "AAAAAAAA"`, then `COLOR 15,4` with no `CLS` — the existing `AAAAAAAA` and every prior line turn white-on-blue along with the new text. `docs/assembly/video.md` already had this right ("In text mode there is one pair for the whole screen"), which is what exposed the contradiction. |
| **Check** | GREP + RUN |
| **Consequence** | A reader who trusted this would print status text in one color expecting it to stay put, then watch every line on the screen change color together the next time `COLOR` runs — the opposite of what the chapter promised. |
| **Fix** | Phase 8's color-chart pass rewrote the paragraph: one pair for the whole screen, described as "a pair of colored lights the whole screen sits under" rather than paint. `docs/using/sound-and-video.md`'s shorter `COLOR` bullet had the same gap (it didn't say retrospective either way) and was tightened at the same time. |
| **Update, 2026-09-17** | Re-scoped to BIOS 1.6 and the TMS9918A, where it stands. On BIOS 2.0 the AC6502-PICOVDP keeps a color pair per cell, `COLOR` and `VideoSetColor` set a pen for what prints next, and the chapter's original sentence — text already on the screen keeps its colors — is true again. `docs/basic/sound-and-video.md`, `docs/using/sound-and-video.md` and `docs/assembly/video.md` now say so; `samples/assembly/rainbow.asm` prints a line per pen and asserts the picture. The 1.6 wording is kept in the v1 edition. |

### A46 — The F18A forum documentation describes registers that never shipped

| | |
|---|---|
| **Claim** | `F18A documentation.pdf` (Matthew Hagerty's collected forum posts) documents four scroll-limit registers at VR50–VR53, a "fixed map" bitmap of per-tile scroll exemptions based at VR10, page-size bits in VR30 alongside a horizontal banner size, and page-start bits in VR29. Its VR49 bit map names bit 7 `FIXED_EN`. |
| **Truth** | None of that is the shipped register map. In the v1.8 and v1.9 register sheets — the same author, later — VR10 is tile layer 2's name table base, VR11 is its color table base, VR29 carries both layers' page sizes plus the pattern-plane spacing, VR30 is the per-line sprite maximum and nothing else, VR50 is general control and GPU triggers, VR51 is the per-frame sprite maximum, and VR49 bit 7 is `TILE2_EN`. The scroll-limit registers and the fixed map do not exist in either sheet. |
| **Source** | `F18A Registers.xlsx`, sheets `V1.9` and `V1.8`, cross-checked against the Pico9918's F18A Programmer's Reference, which agrees with the sheets on every one of these. |
| **Check** | Read all three sources against each other. Nothing here can be run: F18A mode is hardware-only and the emulator masks register writes to 0–7 (`AC6502-EMULATOR/src/core/IO/Video.ts:279`). |
| **Consequence** | Severe for anyone writing F18A code from the forum posts, which are the most discoverable F18A document on the web and read as a specification. Following them puts a scroll window into general control and the GPU trigger bits, which is not a subtle failure. |
| **Fix** | `data/f18a.json` is built from the v1.9 sheet, and every register the posts disagree about carries a `conflict` field that the reference page prints under the register as *"The sources disagree."* The posts are still the best explanation of *why* the parts work as they do — the unlock rationale, the bitplane scheme, the paging model, `PIX` — and that material is what the chapters draw on. |
| **Update, 2026-09-17** | Out of scope on `main`: the F18A pages, `data/f18a.json` and the F18A card left the current edition with BIOS 1.6 and live only in the frozen v1 edition, where this entry's fix stands. The AC6502-PICOVDP does not implement the F18A register set. |

### A47 — The Pico9918 reference tabulates the enhanced color modes one step too high

| | |
|---|---|
| **Claim** | The Pico9918's F18A Programmer's Reference gives the ECM levels as 2, 4, 8 and 16 colors from 1, 2, 3 and 4 bitplanes. |
| **Truth** | 2, 4 and 8 colors from 1, 2 and 3 planes. Every other source says so and they are mutually consistent: the F18A HDL's index expression takes one, two and three pattern bits for ECM1–3; both register sheets label VR49's fields "1-bit / 2-bit / 3-bit color mode"; the pattern table grows 2 KB → 4 KB → 6 KB, which is one, two and three planes; and Hagerty's sprite discussion states the visible counts as 1, 3 and 7 "vs 2, 4, or 8" precisely because sprite index 0 is always transparent. A fourth plane has nowhere to come from — ECM is a two-bit field whose top value is 3. |
| **Source** | `F18A documentation.pdf` (HDL excerpt, ECM sections, sprite section); `F18A Registers.xlsx` VR49 notes on both sheets. |
| **Check** | Read the sources against each other; arithmetic on the pattern-table sizes. |
| **Consequence** | A reader sizing a pattern table from the higher figures allocates 8 KB where 6 KB is needed, and expects sixteen colors in a tile that can hold eight. |
| **Fix** | `data/f18a.json` carries the lower set, and `colorModeConflict` records why. The chapter prints the lower set without qualification — this is the one conflict resolved rather than left open, because the evidence is one-sided. |

### A48 — Two F18A claims that cannot be settled from here

| | |
|---|---|
| **Claim** | Two conflicts between the F18A sheets and the Pico9918 reference where the evidence is genuinely balanced. **(a)** Palette byte order: Hagerty's worked example sends the red byte first, the Pico9918 reference documents the green-and-blue byte first. **(b)** Sprite attribute bit 4: the v1.9 sheet calls it a per-sprite 16×16 size override, the Pico9918 reference calls it an opaque-sprite flag in 16×16 mode. |
| **Truth** | Unknown. Both are observable in about a second on real hardware and not at all without it. |
| **Status** | `open` — and open in a way that only an ACE with the enhanced firmware can close. |
| **Check** | None available. F18A mode does not exist in the emulator. |
| **Consequence** | (a) is self-announcing: get it backwards and the colors are visibly wrong on the first entry you write. (b) is quieter — code that relies on either reading may work on one card and not the other. |
| **Fix** | Both are printed on the page as open questions rather than resolved: `docs/f18a/color.md` tells the reader to write four entries and swap the order if the colors come out wrong, and `docs/f18a/sprites.md` says to assume nothing about bit 4 in code meant to run on both cards. Also carried in `data/f18a.json` as `palette.writeOrderConflict` and `attributes.spriteUnlocked.conflict`. Close them by testing on hardware. |
| **Update, 2026-09-17** | Still open, and now only a question about the v1 edition: the F18A pages that print both readings are frozen there, and nothing on `main` depends on either. |

### A49 — The bitmap layer's priority bit is described two ways by its own author

| | |
|---|---|
| **Claim** | VR31 bit 6. The v1.8 register sheet calls it priority over **sprites**; the v1.9 sheet calls it priority over **tiles**. |
| **Truth** | Over tiles. The Pico9918 reference's layer-priority rules settle it independently: a bitmap-layer pixel clears the priority flag it inherited, so a sprite wins over the bitmap layer even where the bit is set and the tile beneath had priority. The bitmap layer is never drawn above a sprite, which makes "priority over sprites" impossible to be a description of anything. |
| **Source** | `F18A Registers.xlsx` sheets `V1.8` and `V1.9`; the Pico9918 F18A Programmer's Reference, "Layer Priorities". |
| **Check** | Read the sources against each other. |
| **Consequence** | Anyone reading the v1.8 sheet plans a HUD drawn in the bitmap layer over their sprites, and cannot make it work. |
| **Fix** | `data/f18a.json` records the v1.9 reading with the conflict noted, and `docs/f18a/bitmap.md` states the rule in the negative — *the bitmap layer is never drawn over a sprite* — because that is the form a reader needs. |

### A50 — `AC6502-BIOS/README.md`: the GOSUB and FOR stacks put in the wrong page

| | |
|---|---|
| **Claim** | The README's RAM map gave `$0400–$05FF` as "BASIC line-input buffer, GOSUB stack, FOR stack". |
| **Truth** | Neither stack is there. `$0400` is `BAS_LINBUF` (the raw input line) and `$0500` is `BAS_TOKBUF` (tokenizing scratch); `GOSUB` and `FOR` frames are pushed onto the **CPU stack in page 1**. |
| **Source** | GREP. `BASIC.asm:204` says it in as many words — "GOSUB / FOR stacks live elsewhere; `$0500-$05FF` doubles as the tokenization scratch buffer" — and `BASIC.asm:209-210` defines both buffers. `BasCmdGosub` and `BasCmdFor` both `pha` their frames. |
| **Check** | GREP |
| **Consequence** | It is the reason A23's "up to 8 nested loops" looked plausible: a 512-byte region would explain a small fixed limit, where the truth is a 256-byte page shared with everything else the interpreter is doing. Anyone reasoning about how deep they can nest from this map reasons from the wrong number and the wrong place. |
| **Fix** | `fixed` — `AC6502-BIOS` bbca238 splits the row in two, names each buffer, notes that the CPU stack row is where the frames actually live, and adds a caution under the table that none of `$0400–$07FF` is free memory. |

### A51 — `AC6502-DEV/README.md`: the Output Board's J1 named SPEAKER

| | |
|---|---|
| **Claim** | The DEV Output Board BOM gave `J1` as `SPEAKER`. |
| **Truth** | The schematic's Value for that connector is `AUDIO`. |
| **Source** | SCHEM: `Hardware/DEV Output Board/Rev 1.0/DEV Output Board.kicad_sch`. |
| **Check** | SCHEM |
| **Consequence** | Trivial on its own. It is recorded because of how it was found: every designator in all five KiCad repos was compared against the schematic of the same name, revision by revision, after A20 and A42 showed the ACE's had drifted. This was the only other disagreement in the family — the COB's 33 board sections, the VCS's five boards and the KIM's three all agree with their schematics. |
| **Fix** | `fixed` — `AC6502-DEV` f5e5649. |

### A52 — The frame reports a normal startup as a permanent error

| | |
|---|---|
| **Observation** | Any frame carrying `prg`/`prg64` shows a red banner over the picture reading *Loaded — waiting for BASIC to boot to finish setting up the program*, and it never goes away. Reproduced in Chrome against the 2.6.0 web build at t=2 s, 5 s and 9 s, long after BASIC is up and the program has run. |
| **Truth** | Loading a program before the machine has booted is the supported way to do it and the way every embed on this site does it: the store writes the image, sets `loadWarning` as a *status*, and clears it when the end-of-program pointers are fixed up a moment later. `EmbedApp.vue` snapshotted that status once at mount and pushed it into `problems`, a permanent list rendered in red. The condition it describes resolves in about a second; the banner did not. |
| **Source** | Emulator 2.6.0, `dist/web/embed.html` |
| **Check** | RUN |
| **Status** | `fixed` — `AC6502-EMULATOR` d3632c1, released as **2.6.1**, which this site has been pinned at or past ever since. The warning is read *after* BASIC is ready rather than before, so only a load that genuinely failed reaches the banner; under `autostart=0` it waits for the machine to be started at all, since a program that has had no chance to load has not failed to load. The banner is also restyled from red to a neutral note, because nothing that reaches it is fatal — a malformed parameter has already fallen back to its default, and a file that would not load leaves a working BASIC prompt behind it. Verified by building both ways and driving the frame in Chrome: the banner is present at 2 s, 5 s and 9 s before the change and absent after. |
| **Consequence** | It was on every embed on this site that carries a program — twenty of them — announcing a fault, in red, on a machine that was working. Nothing in the docs described it, so there is no prose to correct; what needed correcting was the frame. |

### A53 — `autotype` cannot answer the boot menu, because it waits for BASIC

| | |
|---|---|
| **Observation** | An ACE gives five seconds at `ENTER=BASIC  ESC=MONITOR` before defaulting to BASIC, and a frame sits through all five. `autotype` cannot shorten it: it waits for `isBasicReady` before typing, so a leading `\r` arrives after the countdown it was meant to answer. |
| **Truth** | Not a bug — `autotype` waits on purpose, so that `autotype=RUN\r` cannot fire into a machine that is not listening. But it means the URL parameters alone cannot skip the boot menu, and a keystroke injected at reset *is* taken: with the machine paused at reset, `dbg send '\r'` then `run` reaches the `OK` prompt in under 900k cycles against about 5.4M for the countdown. It survives `KernalInit`. |
| **Source** | Emulator 2.6.0, `EmbedApp.vue` `autotype()`; reproduced on the CLI with `--pause` |
| **Check** | RUN |
| **Status** | `wontfix` upstream for now — worked around here. |
| **Consequence** | `<Emulator>` sends one `6502:type` with a carriage return when the frame announces `6502:ready`, which is the site's only use of the message API and the reason it passes `origins`. It is the difference between a reader clicking a button and waiting five seconds and a reader clicking a button and seeing a program. The one chapter that is *about* those five seconds asks for them back with `countdown`. |


### A54 — A relative `prg=` is relative to the emulator, not to your page

| | |
|---|---|
| **Claim** | `EMBEDDING.md`'s opening example is `embed.html?prg=game.prg`, and PLAN.md's Phase 11 says of itch.io that "a `.prg` uploaded beside the page loads fine". Both read as though a relative path resolves against the page doing the framing. |
| **Truth** | It resolves against the **frame's** document, because the frame is what calls `fetch`. A host page at `http://host/host.html` framing `http://host/6502-EMULATOR/embed.html?prg=game.prg` asks for `/6502-EMULATOR/game.prg`, not `/game.prg`. Reproduced in Chrome with the file present beside the host page and absent beside the frame: `prg: game.prg: HTTP 404 File not found`, over a working BASIC prompt. |
| **Source** | Emulator 2.6.0, `src/renderer/src/embed/media.ts` — `fetch(source.url)` with no base. |
| **Check** | RUN |
| **Status** | `confirmed` — inherent rather than fixable. The frame cannot read the parent's URL cross-origin, so it has no way to resolve against the host page even in principle. It is a documentation defect, in this repo's plan and in `EMBEDDING.md`'s example — the latter corrected in `AC6502-EMULATOR` d3632c1 (2.6.1). |
| **Consequence** | It is the difference between the starter folder working as uploaded and not working at all, and it fails *quietly* — a visitor gets a BASIC prompt rather than a blank frame, so a page can look almost right. `samples/embed/itch/index.html` resolves the address at load time with `new URL('game.prg', location.href)`, which is also the only way to do it on itch, where the address is not known until after the upload. `docs/using/emulator.md` gives the trap its own warning block and shows an absolute URL in the one-frame example. PLAN.md's Phase 11 note is corrected in its *What shipped* section rather than in the plan text, which is a record of what was believed at the time. |

### A55 — Three instruction timings were the NMOS 6502's, not the W65C02S's

| | |
|---|---|
| **Claim** | Both emulators present themselves as W65C02S machines, and every cycle budget, `wait --cycles` and `dbg info` reading is denominated in their counter. The KIM series' episode 16 rests on the claim that a hand count off the data sheet and a measurement on the emulator agree exactly. |
| **Truth** | Three timings were the NMOS part's. `BRA` cost 4 cycles and 5 across a page, because the opcode table carried a base of 3 — the taken-branch total — while the handler added the taken cycle again the way the conditional branches do; it is 3 and 4. The read-modify-write forms of absolute indexed with X cost a flat 7; on this part the four shifts — `ASL`, `ROL`, `LSR`, `ROR` — are 6, and 7 only when the page boundary is crossed. `INC` and `DEC` were named here as well and should not have been: the CMOS optimization never reached the counters, and **A57** puts them back at the flat 7. `JMP ($nnnn)` cost 5; on this part it is 6, which is what the CMOS page-boundary fix costs. |
| **Source** | W65C02S data sheet, **Table 4-1 Addressing Mode Table** (page 20), whose W65C02S column differs from the NMOS column in exactly the two places above, plus its three notes: page boundary +1 (and `STA abs,X` +1 regardless), branch taken +1, read-modify-write +2. Worth knowing where this lives: the data sheet prices **addressing modes**, not instructions — Table 5-1, the per-instruction table, has no cycle column at all. |
| **Check** | RUN — single-stepped with `dbg step` and the cycle counter read either side, then pinned by tests. |
| **Status** | `fixed` — `AC6502-KIMULATOR` bef8d23 and 40f9f31 (v1.0.2), `AC6502-EMULATOR` 82e9c3d and b56ecc9 (v2.6.4), with the `INC`/`DEC` half corrected again in v1.0.4 and v2.6.5 (A57). Both carry a Table 4-1 conformance suite that times every addressing mode against the table and its notes, in the crossing and non-crossing directions, so a regression fails a test rather than a slide. It times ticks rather than reading the opcode table, because `cpu.cycles` is totalled at decode and never sees what a handler adds. |
| **Consequence** | Every measured cycle figure taken on either emulator was one cycle high per `BRA` executed, which for a loop is one cycle a frame: `6502-ASSEMBLY/01-KIM`'s episode 11 frame was recorded as 502,444 and is 502,443. Nothing in a *program* changes — this is the measuring instrument, not the machine — but anything that published a number from it needs re-reading. The KIM series' episode 16 was written around a metronome whose beat is exactly 500,000 cycles; on the old build it measured 500,001, which is what turned this up. This site published three figures and all three were re-read against v2.6.4: the testing chapter's boot-to-prompt cost falls from 5,359,120 to **5,354,440**, the 4,680 cycles being one per `BRA` in the boot menu's five-second wait; the build-and-run chapter's `--json` line stays at **439,400**, because a carriage return takes the menu's default and never enters that wait; and the debugging chapter's `dbg info` count is a free-running snapshot rather than a measurement, so it was re-taken rather than corrected. |

### A56 — `BBR`/`BBS` are a flat 6 cycles, not 5 and a penalty

| | |
|---|---|
| **Claim** | Both emulators timed the Rockwell bit-branches at 5 cycles and added 1 when the branch was taken, by analogy with Table 4-1's note 2. `docs/assembly/idioms.md` priced all six bit operations together: "Each is five cycles". |
| **Truth** | Six, taken or not, with nothing to add. Zero page + relative is not one of Table 4-1's sixteen modes — it came from Rockwell, and the W65C02S data sheet prices it nowhere, which is why every secondary table guessed and why they guessed 5. A bus trace settles it: the part reads the zero page byte and writes it back unchanged — the read-modify-write sequence it shares with `RMB` and `SMB`, which are the same silicon — and then reads the branch target whether it is going to take the branch or not. Six accesses every time, so there is no taken case to price. `RMB` and `SMB` are 5, which is the half the page had right. |
| **Source** | Tom Harte's `ProcessorTests` (`wdc65c02` v1), whose cases carry the bus cycles one at a time. |
| **Check** | RUN — stepped on 2.6.6 with the cycle counter read either side: `BBS0 $40` and `BBR0 $40` are 6 in all four combinations of stored bit and branch direction, `SMB0` and `RMB0` are 5. |
| **Status** | `fixed` — `AC6502-EMULATOR` v2.6.6 and `AC6502-KIMULATOR` v1.0.5, the release that ran the outside suites (A59). The idioms chapter now prices the two groups separately rather than together. |
| **Consequence** | The entry was opened because A55's lesson is that "close enough" timing hides for years, and it hid for one more release than A55 did: the conformance suites written beside the code pinned the untaken 5 and deliberately asserted nothing about the taken case, so the number they were built to protect was the wrong one. Nothing here measured it — the site's own listings all assemble as plain `65C02`, which has no bit-branch — so the cost of the error was a sentence a reader would have budgeted a loop with. |

### A57 — Six ways the emulated core was not a W65C02S

| | |
|---|---|
| **Claim** | Both emulators call their core a W65C02S, and this site describes the processor in an ACE as one — the 65C02 chapter's *What it fixed*, the flag byte in the registers chapter, the cartridge chapter's account of what is true at reset. |
| **Truth** | Six places disagreed with the data sheet, four of them in what a program *does* rather than what it costs. The interrupt sequence did not clear **D**, so a handler reached during a BCD routine did its own arithmetic in decimal — NMOS behavior, and the reason NMOS handlers open with `CLD`. `RESET` left **I** clear, so an interrupt could be taken before the reset routine ran an instruction. `BIT $nn,X` (`$34`) and `BIT $nnnn,X` (`$3C`) were absent, decoded as *implied* NOPs that consumed no operand byte, so everything after one decoded from the wrong address. `ADC` and `SBC` in decimal mode took **N** and **Z** from the binary intermediate — the NMOS defect the CMOS part fixed — and were not charged the extra cycle decimal costs. `INC $nnnn,X` and `DEC $nnnn,X` had been moved to 6 cycles with a crossing penalty by A55's fix and are a flat 7 (A55). And bit 5 of P, which reads 1 on silicon, came back clear from `RTI` and `PHP`. |
| **Source** | W65C02S data sheet: the reset and interrupt sequences, the opcode matrix (which carries `$34` and `$3C`, and prices `INC`/`DEC` absolute indexed at 7 with no crossing note), and Table 4-1's decimal note. |
| **Check** | RUN — stepped on 2.6.5 with `dbg regs` either side. `SED` then `BRK` enters the handler at `P=$24`: **D** clear, **I** set, bit 5 set. `SED`/`CLC`/`LDA #$50`/`ADC #$50` gives `A=$00` with **Z** set and **N** clear. `disasm` decodes `34 10` and `3C 00 20` as `BIT $10,X` and `BIT $2000,X`. Timed by stepping and reading the cycle counter: `INC $nnnn,X` 7 either side of a page boundary, `ASL $nnnn,X` 6 and 7, decimal `ADC`/`SBC` 3 against binary's 2. |
| **Status** | `fixed` — `AC6502-EMULATOR` v2.6.5 and `AC6502-KIMULATOR` v1.0.4, which share the core. Both now check all 256 entries of the instruction table against the opcode matrix — mnemonic, mode and cycle count — which is what turned up the missing `BIT` forms. |
| **Consequence** | Nothing published here moved. The three figures A55 had re-read were re-measured on 2.6.5 and are unchanged — boot to the `OK` prompt is still **5,354,440** cycles and the build-and-run chapter's `--json` line is still **439,400** — because the BIOS boot path uses no decimal arithmetic and no `INC`/`DEC` absolute indexed; all 131 sample cases pass and all 11 screenshots are byte-identical. What changed is that three pages that were already describing the real part are now describing the emulator as well: the 65C02 chapter's decimal-mode flags, the registers chapter's diagram caption that bit 5 always reads 1, and the cartridge chapter's "interrupts are off" at reset. The one page that disagreed with the part is **A58**. |

### A58 — The instruction set chapter said an interrupt inherits decimal mode

| | |
|---|---|
| **Claim** | `docs/assembly/instructions.md`, *Decimal mode*: forgetting `CLD` is dangerous "because everything else — including any interrupt that arrives — is still doing arithmetic in the mode you left set." |
| **Truth** | An interrupt is the one thing that does not inherit it. The W65C02S clears **D** as it takes the vector, after pushing the flags, so a handler starts in binary and `RTI` returns the interrupted code to decimal. The warning is right about the rest of your own code and wrong about the one case it names — and it names that case because it is the famous one on the NMOS part, where it is true. |
| **Source** | W65C02S data sheet, interrupt sequence. |
| **Check** | RUN — the `SED`/`BRK` step in A57: `P=$2C` at the `BRK`, `P=$24` at the handler's first instruction. |
| **Status** | `fixed` — the paragraph now says the processor clears the flag and that the `CLD` an NMOS handler opens with is redundant here. The 65C02 chapter's *What it fixed* gains the same fact next to the decimal-flag cleanup it already described, and the interrupts chapter states it where a reader is writing a handler. |
| **Consequence** | It is advice that reads as a hazard and is not one: a reader who believed it would write a defensive `CLD` at the top of every handler, which is harmless, or — worse — distrust decimal mode near interrupts entirely and hand-roll BCD instead. It survived because the emulator agreed with it (A57): the sentence was true of the machine the docs were checked against, and false of the machine they describe. |

### A59 — Seven more, found by running other people's tests

| | |
|---|---|
| **Claim** | A57 closed with the core checked against the data sheet and against its own suite — all 256 opcodes against the opcode matrix, mnemonic, mode and cycle count. That is the strongest claim a suite written beside the code can make. |
| **Truth** | Not strong enough, by seven. Certifying the core against four suites written by other people for real silicon — Tom Harte's `ProcessorTests`, Klaus Dormann's functional and 65C02 extended tests, Bruce Clark's decimal test, and AllSuiteA — found six more defects in what a program does, plus A56's timing. `BRK` pushed the status byte with **I** already set, so the `RTI` ending a handler restored a byte that said interrupts were masked: one `BRK` and the machine stopped being interrupted by anything, with nothing wrong at the point of failure to look at. `SEI` suppressed a request that was already waiting; the part samples the mask before an instruction's last cycle, so that one is taken once, on the way in — a critical section is looser on the board than it looked here. Decimal `SBC` corrected each nybble separately and rejoined them, which is `$10` out whenever the low nybble's borrow has to propagate, with **N** following it; decimal `ADC` took **V** off the high nybble before that nybble was corrected. Branch targets were never wrapped to 16 bits, so a backward branch from low memory left the address space. |
| **Source** | The four suites, none of which had heard of this emulator, plus the data sheet's interrupt sequence for the `BRK` push. |
| **Check** | RUN — `npm run test:conformance` upstream, 258 cases over 2.54 million generated ones. Spot-checked here on 2.6.6: `CLI` then `BRK` leaves `$30` on the stack — **I** clear, **B** and bit 5 set — under a live `P` of `$24`, and returns to the `BRK` plus two. |
| **Status** | `fixed` — `AC6502-EMULATOR` v2.6.6 and `AC6502-KIMULATOR` v1.0.5, byte-for-byte the same core. One divergence is left, recorded upstream in the test that pins it rather than closed quietly: interrupts are sampled at instruction decode rather than the penultimate cycle, worth up to one instruction of latency. It is jitter rather than a wrong answer, and closing it would change what a single debugger step means. |
| **Consequence** | No measured figure moved — boot to the `OK` prompt is still **5,354,440** cycles, the build-and-run chapter's `--json` line still **439,400**, and all 131 sample cases pass, because the BIOS does no decimal arithmetic on the way to a prompt and every listing on this site assembles as plain `65C02`. Two screenshots did move, and what they show is the `BRK` fix arriving on the page. The Monitor greets a `BRK` by printing the processor's state at the moment it arrived, and that line has read `---B-IZC` in every release until now — an **I** the interrupted program never set, put there by the push. It reads `---B--ZC` on this one. `docs/using/monitor.md` and `docs/basic/machine.md` carry the same line as a hand-typed transcript and were corrected to match; `images/screens/monitor.png` and `wozmon.png` were re-taken. The idioms chapter's bit-operation costs are A56. What the entry is really recording is the lesson: A57 was found by reading the data sheet against the code, and this was found by running code neither had seen. The second kind catches what the first cannot, because it does not share the first's idea of what is worth looking at. |

### A60 — The picture was stretched in portrait, so the shape the page promises was false on a phone

| | |
|---|---|
| **Claim** | `docs/using/emulator.md`, *Fullscreen*: "The picture keeps its 4:3 shape whatever the window is doing." The same chapter offers the browser build as a place where everything in this guide works. |
| **Truth** | True of a landscape window and false of a portrait one. The canvas asked for `height: 100%` with `aspect-ratio: 320/240` and `max-width: 100%`, and the comment beside it said the max-width was what handled a narrow viewport. It is not: a box that already has a definite height ignores its aspect ratio when a max-width clamps it, so the width shrank, the height did not follow, and a 320 × 240 picture came out stretched down the phone. The control bar was the same error in a second place — `.app-main` centered its children, which made the bar shrink to fit its contents, so it never had the full width to wrap into and ran off both edges instead. |
| **Source** | `AC6502-EMULATOR` `src/renderer/src/components/VideoCanvas.vue`, `.canvas-screen`, at v2.6.6 against v2.6.7. |
| **Check** | GREP — the rule is now `width: min(100%, calc(100cqh * 4 / 3))`, which takes the ratio out of the arithmetic rather than out of a fallback. |
| **Status** | `fixed` — `AC6502-EMULATOR` v2.6.7 and `AC6502-KIMULATOR` v1.0.6. The KIMulator's terminal already had the working form and the comment explaining it, so this is one sibling catching up with the other. |
| **Consequence** | The sentence was written at a desktop window, where it was true, and nothing in this repository could have caught it: the screenshots are taken through the CLI, which has no window to be the wrong shape, and the link checker reads addresses rather than pixels. It is A58's shape upside down — there the page was wrong and the machine agreed with it; here the page said what the machine ought to do and the machine on the reader's phone did something else. The chapter now says what a phone actually gets, which is the shape, controls that wrap, and a keyboard. |

### A61 — A machine on these pages has no keyboard of its own

| | |
|---|---|
| **Claim** | Twenty pages carry a machine — twenty-eight of them in all — and most are captioned with an instruction to type into one: *click it once to give it the keyboard, then type* on the front page, *type `RUN`, watch it go, and take it back with Esc* in the keyboard chapter, *click it first so the keys come here* in the first ten minutes. |
| **Truth** | On a phone there is nothing to type with. Both applications grew an on-screen keyboard in v2.6.7 and v1.0.6 and neither frame did: the frame's controls are run, reset, sound and fullscreen, with a power cycle and the speed switch under `controls=full`, and no keyboard among them in either build. There is no text field in the frame either, so a tap raises no keyboard the way tapping a form field would. A machine on these pages starts, resets and can be watched on a phone, and takes its keys only from a keyboard the reader already has. |
| **Source** | `AC6502-EMULATOR/src/renderer/src/components/EmbedControlBar.vue` and the KIMulator's, at v2.6.7 and v1.0.6. |
| **Check** | GREP — `Show keyboard` appears once in each deployed bundle, in the application's control bar; neither frame mounts the component. |
| **Status** | `fixed` — `AC6502-EMULATOR` v2.6.8 and `AC6502-KIMULATOR` v1.0.7, one release later. The mobile work had gone into `index.html` and `App.vue`, which `embed.html` shares neither of, so what came along was whatever happened to live in a shared file. Both frames now carry the keyboard behind a **⌨** in the control bar and a `keyboard=` parameter: `auto` by default, which opens it where the browser reports a touch screen and no mouse and leaves it closed where there is a keyboard on the desk. `controls=none` has no bar to hold a toggle, so `keyboard=1` is how a frame with no chrome gets one. |
| **Consequence** | For one release the captions were advice a phone reader could not take, and it failed quietly: the machine plainly running, the tap plainly doing something, and nothing typing. The default answers all twenty-eight of them at once — no machine here asks for a `keyboard=`, so every one of them gets `auto` and draws the board by itself on a device with none. The chapter that had to explain where the keyboard was now says it comes up on its own, and the keyboard chapter says the machine beside those 67 keys is typed at with a finger. The entry is worth keeping for its shape rather than its lifetime: this repository is downstream of a contract, and a page here can be made false by a release that never mentions it — which is the argument for re-reading the pages a bump touches and not only the numbers. |

### A62 — The KIM's suggested frame size sat exactly on the two-column line

| | |
|---|---|
| **Claim** | This repository frames the KIM at the contract's figure for all four panels, 720 × 480, and the chapter that carries one says "the terminal on the left is the serial monitor described below, on the same machine at the same time". |
| **Truth** | The contract's stated bound is a frame wider than it is tall and **over 480 points high** — half of the real rule, which is a width rule first; see A64. 720 × 480 is exactly on that line and falls the wrong side of it, so a frame built to the suggestion gets the four panels taking turns behind a KIM / TERM / BREADBOARD switch rather than standing beside each other. The figure was harmless until v1.0.7, because until then the switch existed in the application only and a frame drew whatever it was given at whatever size it was given. The contract now suggests 720 × 560, and its loader's default height moved with it. |
| **Source** | `AC6502-KIMULATOR/docs/EMBEDDING.md` at v1.0.6 against v1.0.7 — the sizing table, and its new *A narrow frame*. |
| **Check** | GREP — the row read `all four (default) | 720 × 480` and now reads `720 × 560`, against a threshold the same document states. |
| **Status** | `fixed` — `data/kimulator.json` carries 560, in the same commit as the pin. The figure is right; the inference drawn from it was not, and A64 is that. |
| **Consequence** | It is the interaction that is worth recording rather than either release on its own: v1.0.6 changed nothing about this frame, v1.0.7 gave the frame a behavior the application already had, and a number that had been decorative became load-bearing between the two. A pin moved without reading the contract would have left the KIM chapter describing a terminal on the left of a machine that had stopped putting one there. The height is only a proportion here — the frame takes the width of the page's column and derives the rest — and what this entry got wrong is thinking that settled anything for this site at all. It does not: the column is 688 points, the threshold is a width before it is a height, and the panels have been taking turns at every size since v1.0.7. That is A64. |

### A63 — On a phone the frames here are shorter than the keyboard wants

| | |
|---|---|
| **Claim** | The emulator chapter now tells a reader that a machine on these pages draws the board's keyboard where the device has none of its own, and the contract says a frame that will be read on a phone wants at least 320 × 380 with that keyboard up. |
| **Truth** | The frames here are shorter than that. A machine on this site takes the width of the page's column and derives its height from the shape the contract names — 640 × 520 for the ACE — so about 350 points of column on a phone gives a frame about 284 points high, against the 380 the keyboard is sized for. It works rather than breaks: the keyboard takes `min(34dvh, 13rem)` of what there is and the picture keeps its 4:3 in the rest. Both are simply small. |
| **Source** | The 640 × 520 shape in `data/emulator.json`, the width of a column on this site at phone size, and `EMBEDDING.md`'s *On a phone*. |
| **Check** | Arithmetic from the contract's own figures. Not measured on a handset, which is the reason this is open rather than fixed. |
| **Status** | `open` — the fix is a taller shape for a coarse pointer in this repository's stylesheet, and it wants looking at on a real phone rather than reasoning about on a laptop. |
| **Consequence** | Nobody is stopped: a reader on a phone can now type into all twenty-eight machines here, which they could not before v2.6.8. What they get is a smaller picture over the keys than the frame could give them. It is recorded rather than guessed at because a media query written blind is exactly how a layout gets worse on the device that nobody who tested it owns. |

### A64 — The two-column threshold is a width rule, and no frame on this site has ever cleared it

| | |
|---|---|
| **Claim** | A62 recorded that two columns need a frame wider than it is tall and over 480 points high, moved `data/kimulator.json` to 720 × 560 on that basis, and closed. The KIM chapter went on saying "the terminal on the left is the serial monitor described below". |
| **Truth** | The height was never the bound that governs here. The application decides with one media query — `(max-width: 700px), (max-height: 480px), (orientation: portrait)` — and any one of the three clauses puts the panels behind the KIM / TERM / BREADBOARD switch. A machine on this site takes the width of the page's column, which VitePress sets at **688 points**, so the first clause matches on a desktop exactly as it does on a phone. The KIM frame here has shown one panel at a time since v1.0.7, at every window size, on every device — and the sentence about a terminal on the left described a layout no reader has ever been given. `EMBEDDING.md` states the rule as "wider than it is tall and big enough in both directions" and names only the 481-point height in its sizing table; 700 appears nowhere in the contract. |
| **Source** | `AC6502-KIMULATOR/src/renderer/src/composables/useNarrowLayout.ts`, the `QUERY` constant, at v1.0.7, against `docs/EMBEDDING.md`'s *A narrow frame* and its sizing table. |
| **Check** | RUN — headless Chrome over CDP against the deployed `embed.html`, at 342 × 266 (the box this site's column gives a KIM on a phone) and at 688 × 535 (the box it gives one on a desktop). Both draw the switch. GREP for the query confirms which clause fires. |
| **Status** | `confirmed` — the pages and the note in this repository are corrected, in v1.6.7. What is unfixed is upstream: the contract does not state the bound that decides, so a reader sizing a frame against its sizing table gets the switch without being told why. |
| **Consequence** | 720 × 560 is still the right figure to carry — it is what the contract suggests, and a frame actually built to it does get two columns. What was wrong was the inference. The height moved, the entry closed, and nobody asked what the width of a column on this site is. Two guards might have caught it and neither could: the pin sequence re-reads the contract, but the contract does not state the governing bound, and the link checker reads parameters rather than pixels. Worth recording for how cheap the measurement turned out to be — a browser, a box of the right size, and a look at what came back — against two rounds of reasoning from a documented threshold that produced the wrong answer both times. |

### A65 — The emulator chapter promised the application a behavior only a framed machine has

| | |
|---|---|
| **Claim** | `docs/using/emulator.md`, under *In the browser*: "On a phone the keyboard comes up by itself — Every machine running in these pages checks what it is being read on. A touch screen with no mouse gets the board's keyboard on the glass without being asked." That section is about the full web build. The same claim ran again under *The keyboard on the screen*: "on a device with no keyboard of its own it starts open." The same section put the toolbar "across the top". |
| **Truth** | True of `embed.html`, false of the application. `keyboard=auto` is an embed parameter, resolved once at frame load against `(pointer: coarse) and (hover: none)`; the app has no such check anywhere. `App.vue` opens with `keyboardOpen = ref(false)` whatever it was opened on, and the KIMulator's `showKeyboard` is the same constant. A reader who followed the chapter to the app on a phone got BASIC, a toolbar, and nothing to type with. The toolbar is under the picture rather than over it — `ControlBar` renders after the stage — and wraps into rows on a narrow window. |
| **Source** | `AC6502-EMULATOR/src/renderer/src/App.vue` and `EmbedApp.vue` at v2.6.8; `AC6502-KIMULATOR/src/renderer/src/App.vue` at v1.0.7. |
| **Check** | RUN — headless Chrome over CDP, phone metrics and a touch pointer. The deployed app draws no keyboard until the control bar's *Show keyboard* is clicked; the deployed `embed.html` at 342 × 278 draws the board unasked, over a 137 × 102 picture. The toolbar is at the foot of the window at 1280 × 800 and stacked into three rows at 390 × 844. |
| **Status** | `fixed` — this repository, v1.6.7. The tip now tells a phone reader to tap **⌨** in the app and keeps the automatic half where it belongs, which is a machine framed in a page. |
| **Consequence** | This is A61's fix landing in the wrong sentence. A61 closed on a change to both *frames*, and the paragraph announcing it was written into the section about the *application* — one heading above the section that teaches framing, where it would have been true. Both programs carry a **⌨** and share one 67-key board between them, which is what made the two easy to run together, and the chapter covers three ways to run this machine — a tab, an application, and a frame in someone else's page — with the keyboard behaving differently in one of them. A sentence in a chapter like that has to say which machine it means, and neither the voice checker nor the link checker can tell when it doesn't. |

### A66 — The card promised Wozmon byte for byte, and then `R` stopped being Wozmon's

| | |
|---|---|
| **Claim** | `docs/public/cards/kim.html`, *Did you know?*: the KC Monitor's serial half "speaks the Apple I's **Wozmon** command language, byte for byte — so `bin2woz` output pastes straight in. The only difference is the prompt: `>` rather than a backslash." The card's serial table gives `XXXX R` as "Run the program at XXXX" and says nothing more, while the keypad page opposite it says code launched from `▲` runs as a subroutine and comes back on `RTS`. |
| **Truth** | There are two differences now, and the second is the one a reader trips over. `XXXX R` is a `JSR` through `XAML` in the KC Monitor build this site pins, not Wozmon's `JMP (XAML)`, so a program ending in `RTS` returns to the parser and gets a fresh `> ` prompt — which is what the pad has always done, and the reason the firmware changed. The old build did not merely leave the prompt off: `SER_IDX` still pointed into the line that launched the program, so the next line typed was appended to the live `XXXX R` and re-ran it rather than being parsed. |
| **Source** | `AC6502-KIMULATOR/assets/roms/KCMonitor.bin` at v1.0.7 (`029fb5bd…`) against v1.0.8 (`06601fb6…`), built from `AC6502-KIM` @ `3b5aa805`; `assets/roms/README.md`, *Serial `R` is a call in this build*. |
| **Check** | RUN — the same four lines into both ROMs through the KIMulator's headless CLI: deposit `A9 5A 8D 00 09 60` at `$0800`, `0800 R`, then `0900`. On v1.0.8 the run returns, the prompt reprints, and the line after it is answered `0900: 5A`. On v1.0.7, over `--card-rom`, the terminal shows `0800: A90900` — the address typed after the run swallowed into the line that launched it — and the run never ends. |
| **Status** | `fixed` — this repository, v1.6.8, in the same commit as the pin. The card names both differences and its `R` row says the program comes back on `RTS`; the KIM chapter's *The serial monitor* now gives the command set and says the two consoles agree about what running a program means. |
| **Consequence** | Nothing shipped wrong: the claim was true of every build this site has ever pinned, and stopped being true at the moment of the bump. That is the point of recording it. A61 argued for re-reading the pages a bump touches rather than only its numbers; this is the same lesson with the contract taken out — `EMBEDDING.md` is byte-identical between these two releases, the parameter table and the frame shape did not move, and the link checker, which is the one guard that reads a release at all, had nothing to report. What moved was 8 KB of firmware bundled inside the release, described in a file the pin had never listed as a source. `data/kimulator.json` names `assets/roms/README.md` now, so the next bump is told where else to look. |

### A67 — The test bit held the waveform generator as well as the oscillator

| | |
|---|---|
| **Claim** | The sound chapter's control-register table gives bit 3 as the test bit, and the paragraph above it warns that stopping a note the wrong way — zeroing an oscillator mid-note — "freezes the waveform at whatever level it had reached and you hear a thump". |
| **Truth** | Until v2.6.9 the test bit did the thing that paragraph warns about. `clockOscillator()` returned early on the bit, which is right for the phase accumulator and the noise LFSR — the part does hold both still — but the early return also skipped the last line of the function, which regenerates the voice's output. The waveform generator is combinational on the real chip, a function of the accumulator rather than a register that latches, so holding the accumulator does not stop it producing a value from it. The same control-register write that sets the test bit zeroes the accumulator, so a held voice has a defined output: `$FFF` for a pulse, which the test bit forces high, and `$000` for a triangle or a sawtooth. This build left the voice on whatever sample it happened to be on and went on mixing that under the envelope for as long as the bit was held. The pulse's special case inside `generateWaveform()` had been correct all along and was unreachable, because its only caller returned before it. |
| **Source** | `AC6502-EMULATOR/src/core/IO/Sound.ts`, `clockOscillator()`, at v2.6.8 against v2.6.9. |
| **Check** | RUN — voice 3 driven from the debugger on 2.6.9. Running a pulse with no test bit, `SID_OSC3` reads `$00` and then `$FF` as it oscillates; with the test bit set it reads `$FF` and stays there, and `$00` for a triangle and again for a sawtooth. |
| **Status** | `fixed` — `AC6502-EMULATOR` v2.6.9, one line moved out of an early return. Three tests pin it, each landing the oscillator on a wrong output first, because on the high half of a pulse the assertion would pass by luck. `AC6502-KIMULATOR` is not implicated: it has no SID, and `Sound.ts` is not among the files kept byte-identical between the two. |
| **Consequence** | Nothing here plays it. No listing on this site sets the test bit, the BIOS never does, and the sound samples let a note go through the gate rather than parking it, so all 131 cases pass and all 11 screenshots are byte-identical. The cost was to a reader who went from the control-register table to the bit itself: they would have heard exactly the thump this chapter blames on the other way of stopping a voice, and reasonably concluded the test bit was that same mistake under a different name. Ported music is where it would have been loud, and there is none here. The chapter now says what the bit actually gives — a defined value, and a voice 3 that reads back through `SID_OSC3` — so the two ways of stopping a voice can be told apart at the machine and not only on the page. |

### A68 — This repo's own pages carried BIOS 1.6's reset onto BIOS 2.0

| | |
|---|---|
| **Claim** | `docs/the-ace.md`, `docs/using/keyboard.md`, `docs/reference/glossary.md` (*warm start*), the ACE card and the keyboard card: the reset button "leaves memory alone", so "your program and your variables are still there". `docs/basic/debugging.md`: after a lock-up and a reset "your program is gone". |
| **Truth** | On BIOS 2.0 every reset is a cold BASIC start that keeps the program: the header prints again, `LIST` shows the program, and every variable is cleared. `A=5`, reset, `PRINT A` prints ` 0`, and the header's byte count is `30718` less the program's size. The two claims were each half right. |
| **Source** | `AC6502-BIOS` v2.0 `README.md`, *Boot Sequence* step 8. |
| **Check** | RUN — emulator 3.1.0 on the PICOVDP card: a one-line program and `A=5`, then `dbg reset --warm`, `LIST` and `PRINT A`. |
| **Status** | `fixed` — all six places, in the Phase 3 commits on `bios-2.0` (D1b). |
| **Consequence** | A reader who trusted the variables to survive would restart a long computation from wrong values; one who trusted the program to be gone would retype it. |

### A69 — Flow control was the interrupt handler's job, and BIOS v2.0.1 gave it to three routines

| | |
|---|---|
| **Claim** | `docs/assembly/serial.md`: "The Kernal's interrupt handler does the flow control for you: when the ring buffer gets close to full it raises RTS to ask the other end to stop, and drops it again once `Chrin` has drained things." `docs/assembly/console.md`: keys and serial bytes land in the 256-byte ring buffer and "nothing is lost while your program is busy, up to a full buffer's worth". |
| **Truth** | On `v2.0.1` the decision lives in one routine, `ScRts`, and three callers reach it: `Irq` after it stores a byte, `ReadBuffer` after it takes one, and `SerialChrout` at the end of each character. The third is the one the page could not have guessed. The 6551's TIC bits raise RTS *and* switch the transmitter off, so a machine holding RTS up cannot send — and BASIC echoes every character it reads, so the old scheme could wedge a real board: `SerialChrout` spun on a TDRE that could never arrive, the buffer never drained, and the pin never came down. `SerialChrout` now drops RTS for each byte and puts it back afterwards, with interrupts held off so `Irq` cannot raise it mid-character, and the marks moved down to leave room for what each of those windows lets in — `$C0` up, below `$80` down, the same `$40` of hysteresis the old `$F0`/`$B0` pair had. Two more behaviors came with it: `WriteBuffer` refuses to lap the reader, so a byte arriving on a full buffer is dropped rather than written over input nobody has read, and above the high mark `SerialChrout` drops the outgoing byte instead of opening the gate — the console goes quiet under a flood rather than echoing its way into losing the paste. |
| **Source** | `AC6502-BIOS` tag `v2.0.1` (`62254c1`), `Kernal.asm` — `ScRts`, `ScRtsLow`, `ScRxPoll`, `ScFlooded`, `WriteBufferImpl` — and the `SC_CMD_*` and `SC_RTS_*_WATER` equates added to `BIOS.inc`. |
| **Check** | GREP — the tag's `Kernal.asm` read against `v2.0`'s. The hang itself was found on a real R6551, not here; the BIOS carries the case that reproduces it. |
| **Status** | `fixed` — this repository, in the same commit as the pin. The serial chapter now names all three places the line moves and says the transmitter goes with it, which is what somebody writing `SC_CMD` themselves needs to know; the console chapter says what happens past a full buffer. |
| **Consequence** | Nothing on the site was measurably wrong and nothing shipped broken, which is the point of recording it. The fact base pins slot *addresses*, and not one of the 72 moved — 42 slot *targets* did, and the extractor never sees a target address — so a re-extraction that ought to have been the loudest signal of the release came back as two changed note blocks and a set of hashes. The prose was the only place the change could show up at all, and prose is the one thing in this repository no check reads for truth. It is A58's shape again: the sentence was true of the machine the docs are checked against (emulator 3.1.0 still carries the `v2.0` ROM) and false of the machine they describe. |

### A70 — Six characters, six interrupts — and the ROM stopped counting six

| | |
|---|---|
| **Claim** | `docs/assembly/interrupts.md`, under *Chaining*: a transcript ending `THE PROCESSOR WAS INTERRUPTED 6 TIMES`, and the line beneath it, "Five letters and an Enter: six characters, six interrupts." `samples/assembly/ticker.expect` asserted the same six over a serial console. |
| **Truth** | Six at the machine's own keyboard, where every key is an interrupt and nothing else picks one up. Over a serial console it has been three or four since BIOS `v2.0.1`, and not the same number twice: `SerialChrout` calls `ScRxPoll` while it echoes, which reads the ACIA's receive register straight into the ring buffer, and a byte taken that way clears the interrupt the chip was about to raise. The typed character is not lost — it never needed waking the processor for. Three runs of the old case on the new ROM gave 3, 3 and 4. |
| **Source** | `AC6502-BIOS` `Kernal.asm` — `ScRxPoll` and its call from `SerialChrout`, added at tag `v2.0.1` (`62254c1`) and unchanged at `v2.0.2`. |
| **Check** | RUN — emulator 3.2.0, the case on both consoles. Six every time on `--console video`, eight runs; three or four on the serial console. |
| **Status** | `fixed` — this repository, in the same commit as the pin. `ticker.expect` runs on a video console, which is the machine the chapter shows and the machine in the frame beside it, and asserts the count off the screen. The chapter keeps its six and gains a tip saying what a serial line does to the number and why. |
| **Consequence** | This is the entry A69 said was coming. The claim was true of the ROM the site described until `v2.0.1`, and the site went on checking it against emulator 3.1.0's bundled `v2.0` image for as long as that was the pinned release — so the one sample that could have caught the change was the one being asked the question on the wrong machine. It surfaced the moment the two came back into step, as the single failing case out of 153. The lesson is not about interrupts: a sample whose assertion depends on which console it runs on should name the console it means, and this one did not. |

### A71 — The chapter told a reader to turn on something the emulator no longer leaves off

| | |
|---|---|
| **Claim** | `docs/using/emulator.md`, under *Talking to real hardware*: "Tick **RTS/CTS flow control** under **Settings → SERIAL** as well. It is off until you turn it on." The command-line table offered `--flow-control` as the way to hold input back, `docs/crossdev/agents.md` told an agent to "turn on flow control", `docs/crossdev/build-run-loop.md` said `--flow-control` mattered "as soon as the file holds more than a few lines", and `docs/crossdev/debugging.md` said `dbg info` "says `flow control` when `--flow-control` is on". |
| **Truth** | From emulator 3.2.0 RTS/CTS flow control on the emulated machine's ACIA is on unless `--no-flow-control` takes it away, in the core, the CLI and the app; a settings file from 3.1.1 or earlier is migrated on once. `--flow-control` still parses and does nothing. `dbg info` says the opposite thing now — `no flow control`, and only when it is off. And the app has gained a *second* setting spelled almost the same: **Flow Control** on the serial port row, this computer's end of a real cable, RTS/CTS by default, reached from the CLI as `--serial-flow`. |
| **Source** | `AC6502-EMULATOR` v3.2.0 — `README.md` *Settings Panel* and *Notes*, `src/cli/dbg/Commands.ts` (`flowControl === false`), `src/renderer/src/components/SettingsPanel.vue`. |
| **Check** | RUN — `6502 dbg info --json` on a machine started with no flow-control flag at all reports `flowControl: true`. |
| **Status** | `fixed` — this repository, in the same commit as the pin. Every page that told a reader to switch it on now says it is already on and what turning it off costs; the emulator chapter names both settings and which cable each one belongs to; `scripts/preflight.mjs` and `samples/crossdev/test.sh` stopped passing a flag and kept reading the answer back. |
| **Consequence** | A reader following the old text would have gone looking for a tick box that is ticked, which is harmless, and an agent would have passed a flag that does nothing, which is also harmless. The part that was not harmless is the two settings with one name: the new **Flow Control** is about the *real* port and the old one about the *emulated* ACIA, and a chapter that said "flow control" without saying whose would have sent somebody to change the wrong one while debugging a cable. The advice for a real terminal in `docs/using/serial.md` and `docs/assembly/serial.md` was never about the emulator and did not move. |

### A72 — `AC6502-ASM/6502-VDP.inc` predates `VID_BORDER` — **fixed**

| | |
|---|---|
| **Claim** | `6502-VDP.inc` — the include a reader's `make VDP=1` project uses, copied verbatim into `samples/lib/` — ends the Kernal's video variables at `VDP_P3` (`$039B`), and describes `InitVideo` as setting "the border from `VID_PEN`". |
| **Truth** | BIOS `v2.0.2` adds `VID_BORDER` at `$039C`, and `InitVideo` sets the border from *it* rather than from the pen — which is the whole point of the variable: the border a `COLOR fg,bg,border` asked for survives a return to the Text console, and a console brought up by that `COLOR` comes up in the right border instead of flashing the old one. `VideoSetColor`'s contract is unchanged; it now stores the background in `VID_BORDER` on the way through. |
| **Source** | `AC6502-BIOS` tag `v2.0.2` (`bd476a8`) — `BIOS.inc` (`VID_BORDER`), `Kernal.asm` (`VideoSetPenBorder`, `InitVideoImpl`, `KernalInitImpl`). |
| **Check** | GREP — the tag's `BIOS.inc` and `Kernal.asm` read against `v2.0.1`'s, and `data/memory-map.json` re-extracted, which is where the address on the site comes from. |
| **Status** | `fixed` — `AC6502-ASM` `7476e62` names `VID_BORDER` at `$039C`, corrects `InitVideo`'s description and records that `VideoSetColor` stores the background there; the same commit went into `AC6502-CRT`, `AC6502-PRG`, `AC6502-BIN` and `AC6502-C`'s `6502-VDP.h`, and `samples/lib/6502-VDP.inc` was re-copied so the listing on the site is still byte-identical to the one a reader assembles. The extractor's include check passed either way, because a RAM variable the include leaves out is not an error — it is how the include drops BASIC's and the filesystem's internals on purpose. |
| **Consequence** | Small and easy to hit: a program that wants to set a border before the console comes up has no name for the byte, and the comment sends anyone reading it to `VID_PEN`. Nothing on the site is wrong — the memory map, the Kernal variables table and the screen chapter all come off the fact base or were rewritten with it — and no sample names `VID_BORDER`, so nothing fails to assemble. |

### A73 — The emulator never modelled CTS, so the far end could never stop it — **fixed**

| | |
|---|---|
| **Claim** | `docs/reference/connectors.md` names `CTS EN` and `DCD EN` and says what moving them does to a real R6551. The emulator the site's samples run on had the same chip with CTS tied to ground by fiat — its own `ACIA.ts`: "Every board ties it low or to the cable's CTS ('CTS EN'), so the transmitter is never disabled by it here" — and DCD and DSR read as constants. So nothing the site said about the handshake jumpers could be tried in the emulator. |
| **Truth** | Measured on a real KIM on 2026-09-18 (Serial Card Pro, real R6551, BIOS 1.6, 19,200 baud, the host driving the lines through a characterised null-modem). CTS high stops the transmitter within about 26 ms. A byte written during the gate is held one deep in the data register with TDRE clear, and a second write overwrites it: four writes, one byte out on release, the last. Software that waits on TDRE therefore blocks and loses nothing. DCD high stops the receiver, and a byte arriving meanwhile is lost. DSR high is a status bit and gates nothing. Status bits 5 and 6 track the pins, active low: `$10` at rest, `$70` with both high, `$50` with `DCD Select` moved to ground. A reset with CTS already high printed nothing for fourteen seconds, then the whole banner the moment CTS returned. |
| **Source** | The bench run, recorded in `AC6502-EMULATOR/src/core/IO/ACIA.ts` on `transmitterEnabled` and `receiverEnabled`. The pin wiring per card is in `AC6502-EMULATOR/src/core/IO/SerialCard.ts`, read from the AC6502-COB and AC6502-ACE schematics. |
| **Check** | RUN — emulator 3.3.0: `6502 run --headless --cts cable` with the console's CTS dropped prints nothing, then BIOS 1.6's whole banner once it returns. With `--cts ground` the same run is not held. The full sample suite, 153 cases, passes unchanged at the defaults. |
| **Status** | `fixed` — `AC6502-EMULATOR` v3.3.0 and `AC6502-KIMULATOR` v1.2.0 model the card and its jumpers, and CTS and DCD gate the chip as measured. Both default to ground, where nothing changes. The PicoCalc and the DEV's DB Emulator model a standard Serial Card with its lines at ground, where CTS never gates anything, so neither has one to model. `docs/reference/connectors.md` now says the emulator has the same two jumpers. |
| **Consequence** | Nothing on the site was wrong about the hardware, and no sample could have caught this: every sample runs at the defaults, where a grounded CTS and a missing one behave the same. It matters to a reader who moves a jumper on a real board and wants to see what that costs before building a cable, and to anyone who read the emulator's silence about CTS as the chip's. |

### A74 — The emulator chapter described a port setting that no longer exists, and a terminal the emulator never was — **fixed**

| | |
|---|---|
| **Claim** | `docs/using/emulator.md`, under *Talking to real hardware*: with a port open you "can use it as the terminal for a real ACE", and **Settings → SERIAL** "has two flow-control settings, one for each end of that cable": **Flow Control** for the port and **Emulated machine: RTS/CTS flow control** for the ACE. `docs/using/serial.md` said the same of the emulator as a terminal, "its port is set to RTS/CTS already". |
| **Truth** | A port the emulator opens is wired to the *emulated* machine's serial card. Bytes from the port go into the emulated ACIA and the machine's output goes out of the port, so a real board on the other end is talking to a second ACE, not to a terminal. From 3.3.0 the machine drives the port's RTS itself and reads its CTS, DCD and DSR, and the port opens with the OS's own RTS/CTS off, because it would fight the machine for the line. The port's **Flow Control** setting is gone, `--serial-flow` does nothing, and the other setting is now **Terminal honors RTS**, `--peer-rts honour\|ignore`, with `--[no-]flow-control` kept as a deprecated spelling. |
| **Source** | `AC6502-EMULATOR` v3.3.0 — `src/renderer/src/composables/useSerial.ts`, `src/main/serial.ts`, `src/renderer/src/components/SettingsPanel.vue`, `src/cli/args.ts`. |
| **Check** | RUN — `6502 run --help` on 3.3.0, and `6502 dbg info` on a machine started with `--peer-rts ignore`, which still reads `no flow control`. |
| **Status** | `fixed` — this repository, in the same commit as the pin. The emulator chapter says what the port is wired to, drops the port setting, and describes the card, its jumpers and **Terminal honors RTS** by the panel's labels. `docs/using/serial.md` no longer offers the emulator as a terminal for a board. The flag tables, `agents.md`, `build-run-loop.md`, `debugging.md`, `samples/README.md` and `samples/crossdev/test.sh` name `--peer-rts ignore`. A71 is left as it was: it is the record of 3.2.0. |
| **Consequence** | The old text sent a reader with a real ACE to the emulator as its terminal, which would have put two machines on one cable, and it described a setting that had been the OS guarding its own buffer for a machine it knew nothing about. Nothing was lost, but a reader debugging a cable would have been changing the wrong thing. |

### A75 — Open bus on a cartridge's unfitted second chip reads `$FF` everywhere — **wontfix**

| | |
|---|---|
| **Claim** | *Bigger cartridges* and the Flash Cart linker configs say a one-chip cart has 15, 31 or 63 selectable banks, and say nothing about what the bank values above that do. A reader who writes one finds out by trying it. |
| **Truth** | Bit 6 of the bank register selects the cart's second chip. On a 512 KB cart, which has only U1 fitted, bank values `$40`–`$7F` select a chip that is not there, and every byte of the 8 KB window reads `$FF` for as long as one of them is selected. AC6502-EMULATOR does this today; the PicoCalc port and the DEV's DB Emulator do not run a flash cart at all yet, and `$FF` is the value all three are to give when they do. |
| **On the board** | A floating bus. The window's data lines are pulled nowhere in particular and hold whatever the last driven cycle left on them, so a real cart reads back something that depends on what the CPU did immediately before — often the low byte of the address, often the last opcode, and not reliably either. |
| **Why it stays** | `$FF` is what an erased chip reads, what the linker fills with, and what one value all three emulators can implement the same way. Modelling a floating bus faithfully would mean modelling bus capacitance, and would make a program that reads an absent chip behave differently in each of the three — which is worse than being predictably wrong, because a program that accidentally depends on it would then appear to work in one place and not another. A cart selecting a chip it does not have is a bug in the cart either way. |
| **Check** | RUN — emulator 3.4.0, a 512 KB cart with bank `$40` selected, reads `$FF` across `$C000-$DFFF`. RUN — the same case in AC6502-PICOCALC `test/cart` and in AC6502-DEV `Firmware/DB Emulator/test/cart`, both against `banked-128K.crt`, where `$40` selects an unfitted U2. SCHEM — AC6502-VCS `Hardware/Flash Cart/Rev 1.0`, where U2's footprint is unpopulated on every size below 1 MB and nothing pulls the bus. |
| **Status** | `wontfix` — a decision taken for the whole family rather than a property of one emulator, and recorded here so that a reader who finds `$FF` on their own does not conclude the documentation is wrong. |

### A76 — Program and erase finish instantly on two of the three emulators — **wontfix**

| | |
|---|---|
| **Claim** | *Bigger cartridges* says a routine that programs the cart's flash **has to run from RAM with interrupts off**, because while the chip is busy every read of it returns status bits — including the fixed region, where the code and the vectors are. |
| **Truth** | That is true of the hardware and of one emulator. AC6502-EMULATOR paces the CPU against a fixed clock, so it models the busy window — 20 µs for a byte program, 25 ms for a sector erase, 100 ms for a chip erase — and a routine that got this wrong hangs there exactly as it would on the board. The PicoCalc port and the DEV's DB Emulator don't model how long the chip takes. (The PicoCalc had no fixed clock to measure a window against until its v1.3.0 of 2027-01-01, which runs at 1 MHz.) Both now run a flash cart, and both complete a program or an erase instantly rather than grow a clock for it, which is what this entry was written in advance to say. Both standard polling loops still terminate on them, because a read taken after the write already returns data. |
| **Consequence** | A self-programming routine that runs from the cartridge instead of from RAM will **work on those two and hang on real hardware**. It is the worst shape a divergence can take: the mistake is invisible exactly where somebody is most likely to be trying things out, and shows up only when the cart is real. |
| **Why it stays** | Neither of those two is where a self-programming cartridge is developed, and giving either a cycle-accurate clock to model one chip's timing would be a large change for one feature. AC6502-EMULATOR is where carts get written and is where the window is modelled; the sample routine in *Bigger cartridges* is written and run there. |
| **Check** | RUN — the chapter's save routine on emulator 3.4.0, which erases, programs and reads back through the standard `DQ7` polls, and would hang if it ran from the cartridge. RUN — AC6502-PICOCALC `test/cart` and AC6502-DEV `Firmware/DB Emulator/test/cart`, where a byte programmed into the live window reads back on the very next access, with no window to wait out. What neither port has done yet is run a cart on its own board; that is hardware, not this entry. |
| **Status** | `wontfix` — settled for the family before either port was written, and now what both of them do. Written down because of the consequence above rather than left to be discovered. |

### A77 — The guide called 2 MHz "free performance", and the ACE's sound chip cannot run there — **fixed**

| | |
|---|---|
| **Claim** | `docs/the-ace.md`: "`J1 PHI2 SELECT` picks the CPU speed: **1 MHz or 2 MHz** … 2 MHz is free performance if your particular set of chips is happy with it". `65c02.md`, `idioms.md`, `projects.md`, the ACE and connector cards and `data/systems.json` all offered 2 MHz the same way, and the emulator chapter documented a **1 MHz / 2 MHz** toolbar toggle and `--freq 2`. |
| **Truth** | The SID's clock (U9 pin 6) is wired to the 74HC163's fixed 1 MHz output, not to the jumper, and its chip select is decoded from the address alone. At 2 MHz the SID's clock is high for all of one CPU cycle and low for all of the next, so only every other CPU cycle can reach it: a write in the other cycle is lost, and a read there returns whatever the bus last held. A Rev 1.0 ACE at 2 MHz found its SID on some boots and not others, and its CompactFlash card too, whose probe waits a number of CPU cycles, half as long in time at 2 MHz. The ACE now runs at 1 MHz only: Rev 1.1 drops the jumper, and emulator 3.5.0 drops the setting. |
| **Source** | AC6502-ACE `TODO.md`, "The ACE runs at 1 MHz only", from the Rev 1.0 and Rev 1.1 netlists and AC6502-PICOVDP's Phase 14 results. AC6502-EMULATOR v3.5.0. |
| **Check** | SCHEM — `U9.6` is on `U5.11` (Q3, 1 MHz) in both revisions; `J1` switches only the CPU, VIA, ACIA and connectors. RUN — the emulator's core with the ACE's 2 MHz clocking added: BIOS 1.6 and 2.0.2 boot with the SID found on one cycle parity and missing on the other. RUN — emulator 3.5.0, `6502 run --freq 2` exits 1: *the emulator runs at 1 MHz only, as the ACE does*. |
| **Status** | `fixed` — this repository, in the same commit as the 3.5.0 pin. The ACE chapter tells a Rev 1.0 owner to leave `J1` on 1 MHz and why; the cards and `data/systems.json` say 1 MHz; the toggle and `--freq 2` are gone from the emulator chapter and `build-run-loop.md`. Emulator 3.7.0 brings 2 MHz back, as Settings → CPU CLOCK rather than a toolbar toggle, under a note that 1 MHz is the AC6502 standard and every machine is tested at it, that 2 MHz is untested on most machines, and that the SID plays an octave higher there, since 3.7.0 runs it on the CPU's clock, as every current board does; with it come `--freq 1\|2` and `freq=` in a frame. The emulator chapter's *The clock* documents it with that note and tells the reader to leave it at 1 MHz. |
| **Consequence** | A reader who took the advice got a machine that seemed to work and then lost notes, or booted without its sound chip or its memory card on some starts and not others — a fault that looks like a bad chip or a bad socket, and is neither. |

### A78 — The ACE Rev 1.0 schematic stopped matching the board, and A20 and A42 changed the README to follow it — **fixed**

| | |
|---|---|
| **Claim** | A20 and A42 said the ACE README's designators were wrong because they disagreed with the Rev 1.0 schematic. `docs/public/cards/connectors.html` put the barrel jack at `J17`, `CART` at `J18`, `BUS` at `J19`, `STORAGE` at `J22` and `KEYBOARD` at `J14`. |
| **Truth** | The Rev 1.0 files were edited after the board was ordered. On 2026-05-31, `AC6502-ACE` c862158 removed `R1` and re-annotated, 18 days after the order. It renumbered every resistor after `R1`, moved `J14`–`J22`, and moved `SW17`–`SW70`. On the board that was made, the barrel jack is `J16`, `CART` is `J17`, `BUS` is `J18`, `STORAGE` is `J21`, `KEYBOARD` is `J22` and RESET is `SW70`. That is what the README said before A20 and A42 changed it. The ACE CF Adapter drifted the same way: `AC6502-ACE` e6add3f renamed `J21` to `J1` and `J3` to `J2` after that board was ordered. So did thirteen COB boards, whose later edits went into Rev 1.0 instead of a new revision: Blinkenlights Card, Serial Card Pro, PS2 Helper, Joystick Helper, Video Card, VGA Card, Clock Helper, DB25 Helper, GPIO Helper, Keyboard Encoder Helper, CPU Card, Prototype Card and LCD Card. So did the DEV Output Board, whose J1 reads `SPEAKER` on the boards that were made (see A51), and the Keypad LCD Helper. |
| **Source** | JLCPCB's own copies of the orders. Y91, the ACE Board: its 13 Gerber and drill files are byte-identical to the export in `AC6502-ACE` 83b1b1a. Y89, the CF Adapter: its 13 are byte-identical to ef6370e. The owner checked the silkscreen on real boards. |
| **Check** | SCHEM — the restored PCB's copper, mask, outline and drills regenerate to the same geometry as JLCPCB's files, and its parity against the restored schematic is clean. |
| **Consequence** | "Schematics outrank READMEs" holds only while the schematic still describes the board. For a board that has been made, the Gerbers sent to the fab outrank both. Check a designator against them, or against the board, before calling it wrong. Anyone who followed the numbers from J14 up, or the resistor numbers, was sent to the wrong part: the build notes' `J20` is the POWER LED header on a real board, not VCC. |
| **Status** | `fixed` — `AC6502-ACE` ba72e5a restores both boards' Rev 1.0 files to the orders, and corrects its README, its firmware README and the build notes. `AC6502-COB` 8547d58, ead6448 and bd61605, `AC6502-DEV` ed979f4 and `AC6502-KIM` 0d88c00 do the same for those boards, and keep their later edits as Rev 1.1. This repository corrects the connector card, the keyboard card's source comment and the Rev 1.1 note in `data/systems.json`. `data/systems.json` already named the reset button `SW70`, which is correct for Rev 1.0, so it stays. |

### A79 — The connector pages swapped pins 4 and 6, and called `HRDB` a hard-reset line — **fixed**

| | |
|---|---|
| **Claim** | `docs/reference/connectors.md` and `docs/public/cards/connectors.html` put `EXP0` on bus pin 4 and `EXP1` on pin 6. The card called `HRDB` the ACE's "hard-reset line", and the reference page said `EXP0` and `EXP1` were "tied to the hard-reset line". |
| **Truth** | Pin 4 is `EXP1` and pin 6 is `EXP0`, on every bus, cart and card connector in the five KiCad repositories. `HRDB` is High ROM disable bar: active low, it takes `$C000–$FFFF` away from the ROM, and a cartridge pulls it low by grounding pins 4 and 6. It has nothing to do with reset. |
| **Source** | The netlists of all 56 schematics with a 6502 bus, cart or card connector, read on 2026-11-06. The owner gave the name. |
| **Check** | SCHEM — on the ACE Board Rev 1.0 and Rev 1.1, J17 and J18 pins 4 and 6 are one net, `HRDB`, which also reaches a 1k pull-up and a 74HC00 input. |
| **Status** | `fixed` — both pages give the pins in order and say what `HRDB` does. Each KiCad repository's README now explains `EXP0`–`EXP3` and `HRDB` under *Extra pins*. |


### A80 — "Rev 1.1 boards don't have the jumper": Rev 1.1 has `PHI2 SELECT` again, with the sound chip on the CPU's clock — **fixed**

| | |
|---|---|
| **Claim** | `docs/the-ace.md` (after A77): "Rev 1.1 boards don't have the jumper", and the 2 MHz advice addressed only Rev 1.0. `docs/reference/connectors.md`, the ACE and connector cards and `data/systems.json` said `PHI2 SELECT` is on Rev 1.0 boards only. Nothing mentioned the serial chip's crystal jumpers. |
| **Truth** | The ACE Board Rev 1.1, never made and so changed in place, has `J1 PHI2 SELECT` back where Rev 1.0 has it: pin 1 is the 74HC163's 1 MHz output, pin 2 `PHI2`, pin 3 its 2 MHz output. Unlike Rev 1.0, the SID's clock is `PHI2`, so at 2 MHz the sound chip follows the CPU. 1 MHz stays the family's tested speed; 2 MHz on Rev 1.1 is at the builder's risk. On 2026-11-10 and 11, at 2 MHz, an ACE with an Alliance AS6C62256 RAM and a fast-releasing 74HC00 lot at U14 (the gate that ends `RB` and `WB`) misread one bit of RAM reads; a 74HCT00 at U14, which ends them a few nanoseconds later, or a slower Hitachi RAM, cured it, and the 74HCT00 ran an hour of reads and writes clean. Rev 1.1 fits the 74HCT00. Rev 1.1 also adds the COB Serial Card's optional crystal parts, 1 MΩ and 22 pF behind solder jumpers `JP1` and `JP2`, open for the R6551AP; a Rockwell R65C51P2 gives no serial on a bare crystal and runs with them closed. |
| **Source** | AC6502-ACE `REVISIONS.md` and README *Clock*; commits `9217663`, `54643ab`, `959c38e` (J1 and the crystal jumpers), `8764eeb` (U14), on 2026-11-11. The bench runs of 2026-11-09 to 11 are to be published with AC6502-ACE's bench log (`Bench/2MHZ.md`). |
| **Check** | SCHEM — AC6502-ACE `Tests/check-schematics.mjs` evaluates Rev 1.1 with `J1` on pins 1–2 (the CPU, VIA, ACIA and SID all on U5 pin 11) and on pins 2–3 (all on U5 pin 12); the same 2 MHz check fails on Rev 1.0, whose SID stays on pin 11. BENCH — R65C51P2 on a Serial Card at IO5 with JP2/JP3 closed: 6.3 million register reads and 100 XMODEM loads, no errors. |
| **Status** | `fixed` — the ACE chapter's section is now *The DIP switches and the jumpers*, giving both revisions' advice and the solder jumpers; the connectors page, both cards and `data/systems.json` say `PHI2 SELECT` sets the clock on either revision. The emulator ran at 1 MHz only until 3.7.0, which adds 2 MHz as a Setting (see A77). |
| **Consequence** | A Rev 1.1 builder told the board has no jumper would have looked for one that's there, and left it without a shunt: with no shunt the CPU has no clock. |

### A81 — An empty slot read `$00` in both emulators, which hid a BIOS that took a real one's open bus for a sound chip — **fixed**

| | |
|---|---|
| **Claim** | AC6502-EMULATOR and AC6502-KIMULATOR: a read of an empty slot returns `$00`. AC6502-BIOS 1.6 and 2.0.2: the boot probe records a SID when voice 3's output reads anything but `$00` or `$FF`, and waits for a CF card for a fixed 65,536 polls. |
| **Truth** | Nothing drives the data bus in an empty slot, and the boards have no pull-ups, so a read returns the last byte on the bus: for `LDA $981B` the operand's high byte, `$98`. A KIM with no Sound Card therefore booted with `HW_PRESENT` `$50` and ran the SID setup into an empty window, and read `$8C` (busy) at the CF status register and waited out the CF probe's 0.85 s on every boot. Real CF cards took 426 to 545 ms to start, so at 2 MHz, where the count halves, all three measured would have been missed. |
| **Source** | BIOS 1.7 and 2.1.0 (AC6502-BIOS `v1.7`, `v2.1.0`): the SID probe wants voice 3's noise to change between reads; the CF probe recognises an empty slot (`$8C` at `$8C07` and `$8F` at `$8F07`) and otherwise waits up to 3.0 s, leaving how long at `$0376–$0378`. AC6502-EMULATOR 3.6.0 and AC6502-KIMULATOR 1.4.0 read an empty slot as open bus, bundle those ROMs, and the emulator adds `--cf-busy` for a card that takes time to start. |
| **Check** | BENCH — a KIM over serial, 2026-11-03 and 11: `$981B` read `$98`, `$8C07` `$8C`, `$8F07` `$8F`, with no Storage Card or an empty socket; with BIOS 1.7, 20 boots of 20 read `HW_PRESENT` `$10` without a Sound Card and `$50` with its ARMSID; three CF cards timed at 425.6 ms (Promaster 128 MB) and 460.6 to 550.0 ms (two SanDisk Ultra II 2 GB), all busy as `$80`. RUN — emulator 3.6.0 with `--empty sound`: BIOS 2.0.2 and 1.6 read `HW_PRESENT` 127, 2.1.0 and 1.7 read 63. |
| **Status** | `fixed` — in the BIOS and both emulators, and here: the fact base, cards, transcripts and screenshots follow 2.1, the pages for the 1.x machines say they run 1.7, and the site is verified against emulator 3.6.0. |
| **Consequence** | Every ROM tested on an emulator passed a probe that a real machine without the card would fail, and the emulators showed nothing wrong. A program that checked `HW_SID` before playing sound would have written to an empty slot on any machine without one. |

### A82 — "The current BIOS also misses the CompactFlash card at start-up at 2 MHz": 2.1.0 finds it — **fixed**

| | |
|---|---|
| **Claim** | `docs/the-ace.md`, *The DIP switches and the jumpers*: "The current BIOS also misses the CompactFlash card at start-up at 2 MHz", true of 2.0.2 and left standing when the site moved to 2.1.0 (A81). |
| **Truth** | BIOS 2.1.0's CF probe waits up to 30,000 polls, 1.5 s at 2 MHz, so it finds the card at start-up at 2 MHz; 2.0.x's counted wait was about 426 ms there, shorter than a Promaster 128 MB takes. Files written and read at 2 MHz match byte for byte. |
| **Source** | AC6502-BIOS `v2.1.0`; the ACE round of 2026-11-12 (AC6502-ACE `Bench/LOG.md` under that date, with the plan it ran in `Bench/writeups/bios-plan/`). |
| **Check** | BENCH — an ACE Rev 1.0 with RAM Patch 1.1 and a 74HCT00 at U14, BIOS 2.1.0 (`991ba3c2…`), J1 at 2 MHz: the Promaster found on 6 boots of 6 (8,595 to 8,604 polls, about 430 ms); ROM `$C000–$FFFF` saved to the card with `BSAVE`, loaded back with `BLOAD` over a zeroed buffer and returned over XMODEM: 0 bytes of 16,384 differing in each of 4 files written at 2 MHz and read at 2 MHz and at 1 MHz, and a 1 MHz file read at 2 MHz. |
| **Status** | `fixed` — the page says BIOS v2.1 finds the card at 2 MHz and earlier versions don't. AC6502-ACE's README says the same, with the SID and CF probes' bench results under *Known limits*. |
| **Consequence** | A builder running Rev 1.1 at 2 MHz on 2.1.0 would have been told their CF card can't be found at start-up. |
### A83 — The pages name only the DS1511Y; the RTC Adapter and Rev 1.1's DS1501 now fit too — **confirmed**

| | |
|---|---|
| **Claim** | `docs/the-ace.md`, `docs/assembly/clock.md`, `docs/public/cards/ace.html`, `cob.html` and `memory-map.html`, `docs/.vitepress/diagrams/io-slots.svg`, and the fact base (`data/hardware.json`, `data/systems.json`, `scripts/extract-facts.mjs`): the RTC is a DS1511Y. |
| **Truth** | Still the part every board was made and tested with, so nothing here is false. But a builder now has two cheaper choices the pages don't mention: the RTC Adapter (AC6502-COB), a DS1501 and its crystal on a DIP-28 plug that fits the DS1511Y's socket on any ACE Board or RTC Card, and a bare DS1501 on ACE Board 1.1 and RTC Card 1.1, which carry its crystal. Both are untested, and both need the CR2032 kept fitted and the Crystal Select bit cleared once (`POKE 34831,PEEK(34831) AND 191`) until AC6502-BIOS #4 is fixed. |
| **Source** | AC6502-ACE README, *The RTC* (`98c0763`); AC6502-COB README, *Adapters* (`0e34485b`); [AC6502-BIOS #4](https://github.com/AC6502/AC6502-BIOS/issues/4). |
| **Check** | SCHEM — AC6502-COB `Hardware/RTC Adapter/Rev 1.1`: U1, a DS1501, straight through to the plug but for pins 2, 3, 21 and 25; ACE Board 1.1 and RTC Card 1.1 put a 32.768 kHz crystal on the socket's pins 2 and 3 and ground 21 and 25. |
| **Status** | `confirmed` — to be worked with the rewrite of the machine pages, from the two READMEs. BIOS 1.8 and 2.2.0 close AC6502-BIOS #4: the boot probe clears the Crystal Select bit at every boot, so with either of them the one-time `POKE` is not needed, and a page that names the DS1501 says to use BIOS 1.8 or 2.2.0 or later rather than giving it. The fact base, re-extracted from 2.2.0, already names both parts (`RTC (DS1511Y or DS1501)`), and `samples/lib/6502-VDP.inc` carries `RTC_CTRL_B_CS`. |
| **Consequence** | A reader pricing a build sees only the $41 module. |

### A84 — "Ten times a second", and an emulator keyboard that never waited for a held stick — **fixed**

| | |
|---|---|
| **Claim** | `docs/reference/keyboard-matrix.md`, *Why reading a joystick is fiddly*: the controller scans the ports "ten times a second", and `KBDisable` leaves "about 200 µs of settling". `docs/assembly/input.md` and `docs/basic/controls.md` said nothing about how often to read a stick or what a held stick does to typing. AC6502-EMULATOR before 3.7.0: a key typed with a stick held arrived at once, a key code stayed on its port until the program read it, and a stick read in a tight loop cost the keyboard nothing. |
| **Truth** | The AB Controller sweeps the grid every 10 ms, a hundred times a second, and calls a key pressed after two sweeps agree. `KBDisable` waits 50 loops of 5 cycles, about 250 µs at 1 MHz. A controller sends a key open-drain and reads it back; a held stick, or two held keys that bridge a row, holds the key back until released, and the keys typed after it queue behind it, so a key arrives late but never wrong. With left held every letter waits; with right held nothing does. A key in the column of a held joystick-1 line, or the row of a held joystick-2 line, is not seen until the stick lets go. Each code stays on its port for 20 ms and the port then reads idle, so a program polling the VIA's flag less than once a frame loses keys. Each `ReadJoystick1` or `ReadJoystick2` takes both ports for a quarter of a millisecond, and a loop that reads one back to back leaves the keyboard dead. The emulator modelled none of it, so a program that polled too slowly, or read a stick in a tight loop, worked in the emulator and lost keys, or the whole keyboard, on the machine. |
| **Source** | AC6502-ACE `Firmware/AB Controller/README.md`, *Matrix Mode*, *Sending a key code* and *Joystick Reads*; AC6502-BIOS `v2.2.0` `Kernal.asm`, `KB_SETTLE_COUNT` and the `ReadJoystick1` notes in `6502-VDP.inc`; AC6502-EMULATOR `v3.7.0`, whose keyboard encoder follows the controller firmware. |
| **Check** | BENCH — from the firmware README: an ACE Rev 1.0 at 1 MHz, BIOS 2.1.0, 2026-11-21 and 22, with a RetroRadionics Arcader on JOYSTICK B: a key typed with a direction held waited for the release, `:` arrived with Shift and `;`, and the board's keyboard sent nothing while a program read a stick back to back on the earlier firmware. RUN — emulator 3.7.0, video console: `dbg input joystick left --side b`, then `input type 'PRINT 7'`: nothing reaches the screen in 2,000,000 cycles; `--mask 0` releases it and `PRINT 7` appears. With right held, `X` arrives at once. |
| **Status** | `fixed` — the keyboard matrix page gives a hundred times a second and about 250 µs, and points at the new sections of the assembly input chapter: *Once a frame, and twice to be sure* (read a stick once a frame, debounce over two reads), *Three ways to read the controls*, *Keys typed while a stick is held* and *Polling for keys instead of taking the interrupt*. The BASIC controls page says to keep the game loop to one pass a frame with `VSYNC`, and that a key typed while a stick is held waits for the stick. The emulator chapter says its keyboard does the same. AC6502-EMULATOR 3.7.0 models the controller; this site is verified against it. |
| **Consequence** | A game written and tested in the emulator could read its stick in a tight loop, or poll for keys once in a while, and work there, then lose keys or have no keyboard at all on a real ACE. A player holding a stick saw typed keys go missing for a moment and come back, and nothing on the site explained it. |

### A85 — An emulator that typed a held key again on every auto-repeat — **fixed**

| | |
|---|---|
| **Claim** | AC6502-EMULATOR before 3.7.1: a key held on the computer's keyboard typed again each time the computer auto-repeated it, so holding <kbd>K</kbd> typed `KKK…`. No page said whether a held key repeats on the machine. |
| **Truth** | The board's keyboard has no repeat. The AB Controller's sweep types a key only as it goes down (a key pressed now that was not pressed at the last sweep), so a held key types once and again only after it has been released. A PS/2 keyboard does repeat: the keyboard resends a held key's make code, the controller queues every make code it receives, and it never sends the keyboard a command that would turn the repeat off. |
| **Source** | AC6502-ACE `Firmware/AB Controller/src/main.cpp`, `scanMatrix()` (*Phase 3*, a key event on the press transition only) and `ps2ToAscii()` (a key queued for every make code); the KEH and IB Controllers carry the same code. AC6502-EMULATOR `v3.7.1`, `0482ae6`. |
| **Check** | GREP — the firmware, as above. RUN — headless, `--console video --vdp picovdp`, after boot: `dbg input key KeyK --down` three times with 300,000 cycles between (the first press, then two the way a host's auto-repeat sends them), then `--up`: 3.7.0 leaves `KKK` on the prompt line, 3.7.1 leaves `K`. |
| **Status** | `fixed` — AC6502-EMULATOR 3.7.1 ignores a second press of a held key on the matrix keyboard and still types each one on the PS/2 port. The keyboard chapter's *Holding a key down* says a key types once and that a PS/2 keyboard repeats; the emulator chapter says the emulator ignores the computer's auto-repeat. |
| **Consequence** | A program tested in the emulator could count on a held key repeating, a cursor or a menu that kept moving while an arrow was held, and find it moving one step at a time on the machine. |

### A86 — "Rev 1.1 fits a 74HCT00 at U14" and wires the RAM to keep driving the bus: both came out, and the RAM is a Hitachi — **fixed**

| | |
|---|---|
| **Claim** | `docs/the-ace.md` (*The DIP switches and the jumpers*, after A80): Rev 1.1 fits a 74HCT00 at U14, "which holds the bus a little longer", and wires the memory chip at U7 "to keep driving the bus until the processor has finished every read"; a fast memory chip "can stop driving the data bus a few nanoseconds before the processor has finished reading it". `data/systems.json`'s Rev 1.1 notes: U14 is a 74HCT00, and the RAM's output enable is inverted `RWB` (`RAEB`), the ROM's `ROEB`. |
| **Truth** | The ACE Board Rev 1.1, never made and so changed in place, has a 74HC00 at U14 and the RAM's output enable (U7 pin 22) on `RB`, as Rev 1.0 has, and the ROM's enable is `REB` again (owner, 2026-11-28). Both revisions' parts lists order a Hitachi HM62256LP-70 for U7 in place of the Alliance AS6C62256: in the 2 MHz tests of 2026-11-10 and 11 the Alliance misread with one lot of 74HC00 at U14, and the Hitachi read clean with the same lot. Why the Alliance misreads isn't known, so the page no longer gives a cause. |
| **Source** | AC6502-ACE `REVISIONS.md` (ACE Board Rev 1.1), README *Clock* and `BOM.md`, 2026-11-28. |
| **Check** | SCHEM — AC6502-ACE `Tests/check-schematics.mjs` evaluates Rev 1.1 with U7's `/OE` as `RB` in all 524,288 bus states, so nothing drives the data bus while `PHI2` is low, and fails on the schematic with the RAM's `/OE` on inverted `RWB`; the netlist of Rev 1.1 matches the one of 2026-11-22, before the change, apart from U7's and U14's values. |
| **Status** | `fixed` — the ACE chapter's 2 MHz paragraph says which RAM misread at 2 MHz in testing and which read clean, with no cause; `data/systems.json` drops the 74HCT00 and `RAEB`. |
| **Consequence** | A Rev 1.1 builder would have bought a 74HCT00 the parts list no longer orders, and a reader would have taken an unproven cause for a known one. |

### A87 — "The others play with either": Pong and Snake show a black screen on an AC6502-PICOVDP — **fixed**

| | |
|---|---|
| **Claim** | The Software page: of the games not marked BIOS 2.x, "The others play with either." *Writing a Cartridge*: a cartridge for BIOS 1.x that "programs the video chip itself, register by register," in text mode or Graphics I runs on 2.x as it always did. AC6502-CRT's README: it "runs unchanged whether it prints through the Kernal or drives the video chip itself". |
| **Truth** | Not if it prints or calls `InitVideo` first. On BIOS 2.x that brings up the Text console, which sets `VMODE` (`$0D`), and `M1` to `M3` choose the mode only while `VMODE` is 0. Pong and Snake call `InitVideo` and then set up Graphics I, and the screen stays black. Wizards Lab calls only `KernalInit`, and draws on both. |
| **Source** | AC6502-PICOVDP `SPEC.md` (registers `$00`, `$01` and `$0D`, and §9); AC6502-BIOS `docs/KERNAL.md`, *The console comes up on first use*; `Pong.asm` and `Snake.asm`, 2026-10-14. |
| **Check** | RUN — emulator 3.7.2. Both `.crt` files as released draw on `--vdp tms9918a` and stay black on `--vdp picovdp`. With the one `jsr InitVideo` replaced by `NOP`s, both draw on both. Every cartridge on the page was run on the card or cards its symbols name, and again with the sound, the VIA, and the clock, storage, serial port and banked RAM left out. |
| **Status** | `fixed` — both games have the `TMS` symbol and the BIOS 1.x tag, and the chapter and AC6502-CRT's README say what such a cartridge must not do. The games' own fix is AC6502-DOCS #11. |
| **Consequence** | Somebody with an AC6502-PICOVDP would have burned either game and got a black screen. |

### A88 — "Hundredths of a second", at any speed; a clock for any century; and a cursor that wasn't there — **fixed**

| | |
|---|---|
| **Claim** | *Sticks and Keys*, *Sound and Video* and the BASIC cards: `PAUSE n` and `SOUND`'s duration are in hundredths of a second. *The ACE*, "Running at 2 MHz": "The BIOS and BASIC are happy at either speed", with only the pitch of sound given as different. *Time and Memory That Lasts*: `SETDATE` takes a century, with no limit given. The glossary: the prompt is "the `OK` and the blinking cursor". |
| **Truth** | `PAUSE`, `SOUND` and `SysDelay` count cycles for a 1 MHz clock, so at 2 MHz they last half as long (the owner's decision, 2026-12-29: documented, not changed). The clock keeps centuries 0 to 39: bits 7 and 6 of its century register read back 0, so 99 came back as 19. No BIOS had a cursor before 2.3.0, and 1.x still has none. |
| **Source** | AC6502-BIOS `Kernal.asm` (`SysDelayImpl`) and `docs/BASIC.md` at `v2.3.0`; AC6502-BIOS #8; AC6502-EMULATOR #9. |
| **Check** | RUN — an ACE at 2 MHz with an RTC Adapter 1.1, 2026-12-29: `PAUSE 1000` took 5 s by its own clock, and `$99` written to the century register read `$19`. `samples/_checks/setdate-century` holds `SETDATE` to 39. |
| **Status** | `fixed` — the pages and the cards say what changes at 2 MHz and give the century's range, and *Typing It In* has the cursor, for BIOS 2.x only. |
| **Consequence** | A melody or a game tuned at 1 MHz runs at double speed on a 2 MHz machine with nothing to say why. |

### A89 — "Your program and variables survive" a reset, or don't — **fixed**

| | |
|---|---|
| **Claim** | The BASIC reference card for 2.x: the reset button is a "Warm start — your program and variables survive". The machine pages and the keyboard card, for either BIOS: the variables are cleared. |
| **Truth** | It depends on the BIOS. 2.x starts BASIC cold and keeps only the program. 1.x starts it warm and keeps both. |
| **Source** | AC6502-BIOS `docs/KERNAL.md`, *Boot sequence*, step 8, and `tests/probe/a-reset-shows-the-header-and-keeps-the-program.mjs`. |
| **Check** | RUN — emulator 3.9.0: `A = 42`, a reset, `PRINT A`. BIOS 2.3.0 prints 0 and BIOS 1.9 prints 42. Both still list the program. |
| **Status** | `fixed` — each says what its BIOS does, and the pages and the card that cover both say both. |
| **Consequence** | Somebody trusting the card would have pressed reset on 2.x and lost what a program had worked out. |

### O6 — A picture of a moving program cannot be pinned from the harness — **resolved**

| | |
|---|---|
| **Observation** | `6502 dbg runcycles n` stops on its budget exactly, but serial input queued with `dbg send` is not delivered while it runs: `PRINT 12` sent to a paused machine and followed by `runcycles 2000000` never reaches BASIC, and the same send followed by `wait --cycles 100000 --run turbo` does. `wait --run turbo` in turn returns at its budget and leaves the machine running. So a case that types `RUN` and then settles cannot stop at a fixed emulated cycle after the input arrived, and a program that animates is hashed at a different frame each run (four runs of the first `sprites.asm` gave four digests). |
| **Status** | `fixed` — `AC6502-EMULATOR` `c3e1e38`, released in 3.1.1 and carried into the 3.2.0 this site now pins. `Session.runCycles` made one straight call into the engine, so the headless host's paced serial input — a chunk listener — never ran; it now runs in the scheduler's chunks and calls the listeners between them, landing on the same cycle as before. The suggested fix below is the one that was taken. |
| **Mitigation here** | Kept as it was. The harness's `picture` directive is still documented as for still pictures and `samples/assembly/sprites.asm` still holds still until a key, because a case that does not depend on landing mid-animation is a better case; what has changed is that one could now be written. |
| **Suggested upstream fix** | Let `runcycles` (or `wait` with a stop-on-budget option) deliver queued console input, so a test can type and then stop exactly. |
| **Check** | RUN — emulator 3.2.0, `--console video --vdp picovdp`. `dbg send 'PRINT 12\r'` then `runcycles 2000000` now prints ` 12`. Three runs of a program that recolors the border in a loop, typed in and advanced with `runcycles` alone, gave one digest three times; the same three runs with a `wait --run turbo` anywhere in them still give three, since that call returns at its budget and leaves the machine running. |

### O7 — A one-shot `dbg wait` keeps only what arrived before the match — **fixed**

| | |
|---|---|
| **Observation** | `6502 dbg send <text> --wait <pattern>` returns the output between the write and the match, and nothing after the match. It already passes `since` — the cursor `serial.write` hands back — so the gap is not the write's own output but everything the machine prints *between one match and the next write*, which no later call asks for. Worse, the match is tested once per delivered chunk, after the whole chunk has been appended, so where the return is cut is wherever the host happened to flush — a few characters past the match on an idle machine, a whole line past it on a busy one. A harness that stitches those returns together therefore has the whole transcript only if every wait pattern sits at the end of what the machine had to say. `samples/basic/keys` waited on `(OK\|PRESS)`, which matches the `PRESS` inside the `YOU PRESSED` of a line the machine is still printing, and CI's run of `3c36c3a` came back with ` 1 YOU PRESSED A (CODE 6` and nothing where the `5)` should have been. It had passed since the case was written, and passes every time on a machine with nothing else to do. |
| **Status** | `fixed` upstream — AC6502-EMULATOR **3.2.2** and AC6502-KIMULATOR **1.1.2**, which this site now pins. `wait.for` returns `cursor`, the stream position its transcript ends on, so a one-shot client can read on from there with nothing lost and nothing seen twice, and `dbg send` takes `--since` to pass it back. `matchEnd` says where the pattern matched, for a caller that wants a transcript cut at the pattern rather than at a chunk boundary. |
| **The fix's own regression** | 3.2.1 shipped this by cutting `output` at the match, which removed data from a field callers already read: a harness that concatenates what each call returns lost whatever followed the match in the same chunk. `assembly/bank-store` and `basic/brk-report` failed deterministically here, 3 runs of 3 — caught by running the full suite against the new build rather than trusting the release. 3.2.2 returns `output` whole again and moves the cut to the additive `matchEnd`. |
| **Not a 3.2.0 regression** | The release is what made it show, not what caused it. The same case on the harness as it stood at `b84ef7d` — `--flow-control` asked for, emulator `3.1.1` built from its tag — truncates the same line in the same way: 64 runs across four concurrent checkouts failed 8 times on 3.1.1 and 14 times on 3.2.0, and a run of 32 of each *at the same time*, under the same load, failed 4 times each. The mechanism is in `wait.for`, which neither release changed. |
| **Mitigation here** | `samples/basic/keys` runs on a video console, where the harness advances a fixed emulated-cycle budget after each key and reads the finished screen at the end, so there is no console pattern to land in the middle of. It is also a program a reader drives from a keyboard, which is the right machine for it anyway — the same reasoning that moved `samples/assembly/ticker` there under A70. No other case is exposed: every other `wait` on the site matches either an `INPUT` prompt the program has stopped at or the `OK` that comes back last, and in both the machine prints nothing more until the harness writes again. |
| **Upstream fix taken** | Return the end cursor from `wait.for`, as `serial.write` returns one, and give `dbg send` a `--since` to pass it back — the fix suggested here, and the one that was made. The mitigation below stands anyway: the video console is the right machine for that case regardless. |
| **Check** | RUN — emulators 3.2.0 and 3.1.1, four checkouts of this repository running the case at once on a ten-core laptop. The committed serial case failed 14 of 64 runs on 3.2.0 and 8 of 64 on 3.1.1, cut at a different character from run to run — ` (C` here, ` (CODE` there, ` (CODE 6` in CI — which is the chunk boundary showing through. The video-console case in its place: 40 runs under the same four-way load, no failures. |

- **The Monitor has its own version.** Its banner is `6502 MONITOR v1.1`
  (`Monitor.asm:2537`), independent of the BIOS version and of the BASIC banner.
  Three version numbers ship in one ROM: BIOS v1.6, BASIC V2.0, Monitor v1.1.
  The docs should say so rather than let a reader assume one number covers all.
- **`HW=$7F` on a headless machine is correct.** `MEM` reports `HW_PRESENT`
  (`$030D`), and bit 7 is the video card. Booted headless the BIOS finds no
  video, clears that bit, and routes the console to serial. A machine booted
  `--console video` reports `HW=$FF` — a fully-fitted ACE, which is the machine
  the guide describes. See A10 for the error this distinction caused.
- **The ACE has a power switch and an IO ENABLE DIP bank**, neither of which
  the first pass of Phase 3 mentioned. The DIP switch's eight positions map to
  the eight I/O slot base addresses, so it disables sections of the machine for
  fault-finding. Both are now in `your-ace.md`.
- **`BREAK IN n` names whichever line was executing.** Breaking the two-line
  `GOTO` loop lands on line 10 or line 20 depending on where the check fired;
  the number is not fixed and the docs should not imply it is.
- **`AC6502-ASSETS/README.md:132` does mention the sector buffer** ("of which
  `$0600-$07FF` doubles as the CompactFlash sector buffer"), so PLAN.md
  Appendix C #5 slightly overstates that finding. The real problem with that
  line is A8 above.
