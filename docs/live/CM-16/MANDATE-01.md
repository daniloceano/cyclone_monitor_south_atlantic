# CM-16 — Mandate 01: publish credit, texts and play on MASTER

**Status: authorised.** On 2026-12-24 Danilo chose "Publicar agora" on the decision card "Publicar as correções da CM-16 no MASTER
agora?" (CM-16 conversation).

For **Claude Code on Danilo's Mac**. Publishes CM-16 with **the data that are live today**. **Swell is not contacted at all**
(AGENTS.md § 9). Rules, access to the web machine and the "Do not" list: [CM-12 mandate 01](../CM-12/MANDATE-01.md); same way as
[CM-07 mandate 02](../CM-07/MANDATE-02.md).

## Do

1. **Commit:** `c8a6b36` (merge of PR #40). `git diff --stat 73eedaa c8a6b36 -- site/` must show 11 files, all under `site/src/`.
   If not, stop.
2. **Data folder:** a new `<date>-cm16/` on the web machine: hard links of all of the live folder `2026-12-24-cm07/`, then replace
   **only** `sources.json` with `data/metadata/sources.json` of `c8a6b36` (delete the link first). Same list of files. Do not
   touch the partial folder `2026-12-23-cm11`.
3. **Build:** `npm ci`, lint, static build; `site/out/data/` as hard links of the new folder. Smoke test **10/10**. Any failure:
   stop, publish nothing.
4. **Rollback copy, publication and comparison of files:** CM-12 mandate 01, steps 4 to 6.
5. **On the live site**, headless Chrome, no console error except the 404 of `data/era5/meta.json`:
   - `about/?lang=pt`: methods closed, each opens with a click; group "Rastreamento dos ciclones" credits Gramcianinov, and
     "Couto de Souza" is not in its "Catálogo" line; "espaço de fase" appears nowhere on the page;
   - `?lang=pt&c=20200575`: the list beside the speeds shows "Trajetória (3 h)", "Satélite (12 h)" and "ERA5 (sem dados)"; with
     Satélite, the play stops only at 00 and 12 UTC;
   - `?lang=pt&g=catarina`: "ERA5 (6 h)" turns on the surface field and plays; the first step is centred.
   If anything is wrong, restore `.prev` and report.
6. **Report** in `docs/live/CM-16/PUBLISH_MASTER.md` on `main`, with screenshots (WebP, under 500 kB) in `docs/live/CM-16/screens/`, and
   a line in [TASKS.md](TASKS.md). No host names, users or server paths. Delete no data folder.
7. **So that the publication of CM-10 and CM-11 does not undo this one:** add an amendment to `docs/live/CM-12/MANDATE-01.md`: its
   commit is now `c8a6b36` instead of `73eedaa`, and its `sources.json` the one of `c8a6b36`. If that amendment already names a later
   commit that contains `c8a6b36`, leave it.

Then tell Danilo in Portuguese, in a few lines, that it is live, and ask for a look at https://master.iag.usp.br/monitor/ after a hard
reload (Cmd+Shift+R).
