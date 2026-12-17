# CM-04 — Full Gramcianinov database: handoff

Child conversation, 2026-12-17. Status: **closed 2026-12-17**, delivered and accepted visually on MASTER by Danilo, who
chose to close the front with the follow-ups below left for the queue.

## What the front delivered

1. **Catalogue repository** [`daniloceano/south-atlantic-cyclone-catalogue`](https://github.com/daniloceano/south-atlantic-cyclone-catalogue)
   (public since 2026-12-17; code MIT, data CC BY 4.0). Selection: genesis over the South
   American continent **or** at least one point over the South Atlantic (Equator–60°S, to
   20°E; Natural Earth 1:50m pinned). Built from the updated ERA5 database sent by
   C. B. Gramcianinov (2026-12-16), with two documented, reversible date corrections
   (month-wrap repair; per-file offset measured against Mendeley V4, 85 files). Result:
   25,508 cyclones; 6,059 of the 6,789 old monitor cyclones linked exactly, 730 not in the
   new database, 0 ambiguous. PRs #1 and #2 merged; 42 tests.
2. **Site** reads the catalogue build (data from Swell, not Git): region filter = 3 genesis
   hotspots + South Atlantic (ocean) + South America (continent); old wind, CPS and phases
   only for linked cyclones; no LEC (CM-06); About rewritten with counts read from the data;
   antimeridian drawing fixed; opens on South America (continent) with a small first
   download (1.2 s vs 21 s for the full file). Site PRs #13–#16.
3. **Published on MASTER** (mandates 05 and 06): live = build, `.prev` rollback copy kept.
   Data: Swell `/home/danilocs/cyclone_monitor_site_data/2026-12-16-b/` (+ addendum file).

Reports: IMPORT_REPORT, BUILD_02/03/04_REPORT, PUBLISH_MASTER, PUBLISH_MASTER_2. Decisions:
`docs/live/DECISIONS.md` (2026-12-15 to 2026-12-17).

## What did not work / lessons

- The old monitor catalogue was not built from Mendeley V4; the update needed two date
  corrections (C. B. Gramcianinov informed; revisit if she brings new information).
- The MASTER entry point accepts only a password and blocks an IP after failed or many
  connections: mandates must start after Danilo opens the session, and use one connection.
- Swell → Mac copies are slow (~30 kB/s per connection); Mac → MASTER is fast (~2 MB/s).

## Left open (for the queue)

- **Zenodo DOI** of the updated Gramcianinov database (Danilo sends the link when published;
  then update both provenance registries and the About).
- **First catalogue release + DOI** (Zenodo from GitHub), after the above.
- **GitLab mirror** of the catalogue: needs a project in the lab GitLab (Danilo/IT);
  options in the catalogue's `docs/mirror-gitlab.md`.
- Idea (Danilo, no rush): move the site repository from GitHub to the lab GitLab.
- Swell catalogue clone still on branch `cm04/updated-database` (same content as `main`).
