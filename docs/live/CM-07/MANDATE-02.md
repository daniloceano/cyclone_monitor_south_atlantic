# CM-07 — Mandate 02: publish the CPS of the notable cases and the explosive cyclones

**Status: authorised.** On 2026-12-24 Danilo saw the preview and chose "Publicar os dois" on the decision card "Publicar no MASTER o CPS dos
19 casos e os ciclones explosivos?" (CM-07 conversation).

For **Claude Code on Danilo's Mac**. One publication for CM-07 (site PR #34) and CM-08 (PR #36), with **the data that are
live today**. **Swell is not contacted at all.** Rules, access to the web machine and the "Do not" list: [CM-12 mandate 01](../CM-12/MANDATE-01.md);
same way as [CM-12 mandate 02](../CM-12/MANDATE-02.md) and [mandate 03](../CM-12/MANDATE-03.md). Not included: CM-14 (PR #35), the data of CM-10 and CM-11.

## Do

1. **Commit:** `73eedaa` (merge of PR #36 on `main`; it contains PR #34). `git diff --stat 7966313 73eedaa -- site/` must show 22 files,
   with `site/public/explosive/explosive.json` and `site/public/notable/cps.json`, and nothing under `site/public/data/`. If not, stop.
2. **Data folder:** a new `2026-12-24-cm07/` (use the day's date) on the web machine: hard links of all of the live folder `2026-12-24-cm12/`, then replace **only**
   `sources.json` with `data/metadata/sources.json` of `73eedaa` (delete the link first, so that the live folder is not changed).
   Same list of files as the live folder (372,403); only `sources.json` differs. Do not touch the partial folder `2026-12-23-cm11`.
3. **Build:** `npm ci`, lint, static build of `73eedaa`; `site/out/data/` as hard links of the new folder. Smoke test **10/10**: with these data it also
   checks that every explosive cyclone exists in the catalogue. Any failure: stop, publish nothing.
4. **Rollback copy, publication and comparison of files:** as in CM-12 mandate 01, steps 4 to 6. The folder `explosive/` and `notable/cps.json` are outside `data/`:
   check that both arrived.
5. **On the live site**, headless Chrome, no console error except the 404 of `data/era5/meta.json`:

   | Address after `/monitor/` | Expected |
   |---|---|
   | `?lang=pt&g=catarina` | column "Classe CPS" beside "Classe publicada", phase diagram below |
   | `?lang=en&g=akara` | the same in English |
   | `?lang=pt&ex=1&r=all` | 2,570 cyclones |
   | `?lang=pt&ex=1&c=20200575` | 2.3 times the threshold, 30 Jun 2020 12 UTC to 1 Jul 2020 12 UTC |
   | `?lang=pt&c=20140030` | "Ciclone explosivo: Não" |
   | `?lang=pt&c=20201071&r=all` | "Sem avaliação (muito curto)" |
   | `about/` | section on explosive cyclones; sources `cps_notable` and `explosive_deepening` |

   Also play Catarina for a few steps. If anything is wrong, restore `.prev` and report.
6. **Report** in `docs/live/CM-07/PUBLISH_MASTER.md` on `main`, with screenshots (WebP, under 500 kB) in `docs/live/CM-07/screens/`; a line in
   [TASKS.md](TASKS.md). No host names, users or server paths. List older data folders with sizes; delete none.
7. **So that a later publication does not undo this one:** add an amendment to `docs/live/CM-12/MANDATE-01.md` that its commit is now `73eedaa` instead of `7966313`,
   its smoke test 10/10, and its `sources.json` the one of `73eedaa`.

Then tell Danilo in Portuguese, in a few lines, that it is live, and ask him to open https://master.iag.usp.br/monitor/ with a hard reload
(Cmd+Shift+R) and look at Catarina, the filter "Ciclones explosivos" and cyclone 20200575.
