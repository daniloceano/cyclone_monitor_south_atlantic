# CM-10 — Mandate 02: publish the time-step click fix and the colour-map names on MASTER

**Status: authorised** by Danilo's request of 2026-12-29 ("Troque o nome, aproveite para corrigir…", CM-10 conversation); he starts
it by pasting the block.

For **Claude Code on Danilo's Mac**. Code only, with **the data that are live today**. **Swell is not contacted at all**
(AGENTS.md § 9). Rules, access to the web machine and the "Do not" list: [CM-12 mandate 01](../CM-12/MANDATE-01.md); same way as
[CM-16 mandate 01](../CM-16/MANDATE-01.md).

## What changes on the site

- After choosing a time on the track, the other times can be clicked again (before, the click cleared the track).
- The colour maps "Realçada" / "Cores de vapor d'água" are now "Colorida (padrão do infravermelho)" / "Colorida (padrão do vapor
  d'água)"; in English "Colour (standard infrared table)" / "Colour (standard water vapour table)".

## Do

1. **Commit:** `756f67d` (merge of PR #41), or the newest `main` if a later commit only adds docs. `git diff --stat a656d95 756f67d --
   site/ scripts/ data/metadata/` must show 4 files, all under `site/src/`. If not, stop.
2. **Live version first:** check that the live site is `a656d95` (CM-12 mandate 01). If it is a later commit that is not an ancestor
   of the one you build, stop and ask.
3. **Data:** no new folder. `sources.json` does not change, so the build uses the live data folder `2026-12-23-cm11` as it is
   (`site/out/data/` as hard links of it).
4. **Build:** `npm ci`, lint, `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build`. Smoke **10/10**. Any failure: stop,
   publish nothing.
5. **Rollback copy, publication and comparison of files:** CM-12 mandate 01, steps 4 to 6 (`.prev` = the live site of `a656d95`).
6. **On the live site**, headless Chrome, 1440 × 900, no console or page error:
   - `?lang=pt&c=20190612`: click four different time steps of the track one after the other (stars and circles); each click
     changes the time shown and the track stays selected; hovering a wind point still shows its tooltip;
   - in the satellite box, the "Cores" list shows "Colorida (padrão do infravermelho)" for infrared and "Colorida (padrão do vapor
     d'água)" for water vapour, and choosing it changes the image and the colour bar;
   - the same in English (`lang=en`) for one cyclone.
   If anything is wrong, restore `.prev` and report.
7. **Report** in `docs/live/CM-10/PUBLISH_MASTER.md` on `main`, screenshots (WebP, under 500 kB) in `docs/live/CM-10/screens/`, and a
   line in [TASKS.md](TASKS.md). No host names, users or server paths. Delete no data folder.
8. **So that a later publication does not undo this one:** if CM-14 (PR #35) has a publication mandate naming an older commit, add
   a line to it saying that its commit must contain `756f67d`.

Then tell Danilo in Portuguese, in a few lines, that it is live, and ask for a look at https://master.iag.usp.br/monitor/ after a hard
reload (Cmd+Shift+R).
