# CM-12 — Mandate 03: republish the code, play follows the cyclone

For **Claude Code on Danilo's Mac**. Danilo noticed on the live site that the map does not follow the cyclone during the
play. PR #38 fixes it. **Handing this mandate over is the authorisation to publish.** Code only: no data are copied and
**Swell is not contacted**. Rules, access and "Do not" list: [MANDATE-01.md](MANDATE-01.md); access to Swell:
`AGENTS.md`, section 9.

1. **Commit:** `7966313` (merge of PR #38 on `main`). Check that `git diff --stat b8ee97b <commit> -- site/` shows only
   `site/src/components/CycloneMap.tsx`. If it shows anything else, stop. PR #34 is not included.
2. On the web machine: `npm ci`, lint, static build, as in mandate 01, step 3. `site/out/data/` as hard links of the live
   data folder `2026-12-24-cm12`. Smoke test 8/8. Any failure: stop. The partial folder `2026-12-23-cm11` is not touched.
3. Rollback copy as hard links, publication, and comparison of files, as in mandate 01, steps 4 to 6.
4. On the live site, in headless Chrome: play Catarina (with satellite) and cyclone 20190612 for at least five steps
   each; the cyclone stays in the centre of the map, and the only 404 is `data/era5/meta.json`. If anything is wrong,
   restore `.prev` and report.
5. Add the result to [PUBLISH_MASTER.md](PUBLISH_MASTER.md).

When Swell is back, mandate 01 is run with this commit instead of `b8ee97b`.
