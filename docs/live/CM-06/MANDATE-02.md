# CM-06 — Mandate 02: second ERA5 route without the CDS queue (ARCO-ERA5, same 37 levels)

For **Claude Code on Danilo's Mac** (Swell through ssh with key). Scope is only what is
written here. Rules as in [MANDATE-01.md](MANDATE-01.md) (secrets, never touch, do not).
Mandate 01's run keeps going: never stop the `lec-catalogue` scheduler except for the
short, graceful stop/restart that step 4 needs, with `pipeline stop` and the same start
command.

## Why

Danilo (2026-12-22): the CDS queue is too slow; he does not want to wait months, and
allowed other data sources and, if needed, fewer levels. The LorenzCycleToolkit
documentation (`docs/source/remote_data_acquisition.rst`) shows the time is almost all
CDS queue. Fewer levels would **not** help the queue (one CDS job per track day, whatever
the levels) and change Ca, Az and the boundary terms by several percent. The child's
decision (reversible, recorded in [TASKS.md](TASKS.md) L3): **keep the configuration
(37 requested levels, 32 used, 3-hourly, 0.25°) and add a second source with no queue**,
Google's public ARCO-ERA5 copy at 0.25°, hourly, 37 levels (anonymous HTTPS on
`storage.googleapis.com`, as CM-11 already reads). Its chunks are global per time step,
so it is read **once per time** and cut for **every** cyclone alive at that time (about 6–7
on average), instead of once per cyclone. The CDS keeps working in parallel from the other
end of the record, so the two routes add up.

## 1. Measure first (gate)

1. Find the 0.25° hourly 37-level pressure-level store in `gcp-public-data-arco-era5`
   (e.g. `ar/full_37-1h-0p25deg-chunk-1.zarr-v3`; confirm name, time range covering
   1979-01-01 → 2021-01-07, variables `temperature`, `geopotential`,
   `vertical_velocity`, `u_component_of_wind`, `v_component_of_wind`, levels, chunking,
   compression, bytes per chunk). Record it.
2. Read rate from Swell: one 3-hourly time (5 variables) with 4, 8, 16 and 32 parallel
   connections; MB/s for each. Check the load does not hurt CM-10/CM-11 (they also read
   from the same host): if they slow down by more than half, use the largest setting that
   does not.
3. **Equivalence:** for 3 cyclones already `COMPLETE` from the CDS in `lec_catalogue_v1`
   (one short, one long, one high-latitude), build the toolkit input file from ARCO for the
   same box, times and levels, then (a) compare with the CDS file field by field (max
   absolute and relative difference per variable and level; ERA5 at the CDS is packed GRIB,
   so differences of packing/rounding size are expected), and (b) run the pinned toolkit
   with the same flags on the ARCO file (file given as `infile`, no download) and compare
   the integrated terms with the CDS result: max relative difference per term, scaled as
   the toolkit documentation does (difference of time means / max(|mean|, std)).
4. **Gate:** fields differ only by rounding; LEC terms ≤ 0.1 % scaled difference for energy
   contents and conversions (report the boundary terms and residuals too, whatever they
   are); projected ARCO-only time for all pending cyclones ≤ 10 days at the chosen rate.
   If the gate fails, stop and report the numbers. Do not try other routes without a new
   mandate.

## 1b. CDS with fewer levels: measure the queue (Danilo, 2026-12-22)

Danilo expects smaller CDS requests (fewer levels) to wait less in the queue. The toolkit
benchmark (13 levels, 5° area) still waited 2.7 h (median) per new request, so measure it
here: in the same hour, submit 10 pending cyclones with the 13 levels of the toolkit's
level test (1000, 925, 850, 700, 600, 500, 400, 300, 250, 200, 150, 100, 50 hPa) and 10
comparable pending cyclones (similar days and box) with the usual 37, each on its own key,
using the toolkit's CDS route unchanged except for the level list (a run-root option, not
a toolkit edit). Record queue wait, run time and MB per request for each.
**Rule:** if the 13-level requests are at least 2× faster (median total time per cyclone),
switch the CDS route to 13 levels for every cyclone it computes from then on, with a
`levels` column (`37` / `13`) per cyclone in the state and the product; the ARCO route
stays at 37 (chunks hold all levels, so fewer levels save nothing there). Otherwise keep 37.
The 20 test cyclones count as normal results (with their `levels` recorded).

## 2. Code (branch `cm06/catalogue-population`, same PR or a new one on top)

`scripts/lec_climatology_rerun/arco_extract.py` (+ tests):
- Walks the 3-hourly times **forward from 1979**. For each time, reads the 5 variables
  once (all 37 levels, as the toolkit's own CDS request), cuts every cyclone of the run
  that is not `COMPLETE` and not claimed by the CDS scheduler, with exactly the box,
  grid, levels, variable names, units, dimension order, longitude convention and dtype
  that the CDS route writes (match `inputs/namelist_ERA5-cdsapi`), and appends it to that
  cyclone's partial file. When a cyclone's last time is written, the file is checked like
  a CDS download, renamed from `.part` and handed to the scheduler as `DOWNLOADED`.
- Buffer limit: never more open partial files than fit in 200 GB; it pauses the walk if
  needed. Resumable (a restart continues from the first time not fully written).
- **One SQLite writer stays the rule:** the extractor never writes the database; it
  writes ready files plus a small marker, and the scheduler claims them (add a
  `source` column: `cds`, `arco`, `reused`). A cyclone is never computed twice.
- Antimeridian cyclones (tier 9) stay deferred: no change of the toolkit or the box.

Scheduler change: CDS downloads take pending cyclones **newest genesis first** (from
2020 backwards) so the two routes meet in the middle; priority tiers no longer matter
(Danilo chose all cyclones). Workers and keys as in mandate 01.

Provenance: entry for the ARCO 0.25° store in the catalogue's `metadata/sources.json`
(same pattern as `era5_arco_wb2_512x256`, PR on the catalogue) and per cyclone in the
run root (`source`, store path, chunk sha/etag or byte counts, read time). The result
product will state which cyclones used which route.

`pytest -q` passes (old and new tests). Push, PR, do not merge.

## 3. Start

Graceful `pipeline stop`, start the scheduler again from the updated branch (same tmux
session `lec-catalogue`), start the extractor in a new tmux session `lec-arco` with the
connection count chosen in step 1. After ~1 h: cyclones per hour from each route,
MB/s, buffer size, projected end (both routes together).

## Report

`docs/live/CM-06/RUN_02_REPORT.md` on `main` here: store found, read-rate table, the
equivalence tables (fields and LEC terms, per cyclone), gate result, PR links, first
rates and projected end, what failed. Also bring `RUN_01_REPORT.md` up to date if
mandate 01 has not written it yet. A line in [TASKS.md](TASKS.md). Then tell Danilo, in
Portuguese and in two or three lines, how fast it is going now and when it should end.

## Acceptance criteria

- [ ] Store identified; read rates measured; CM-10/CM-11 not hurt.
- [ ] CDS queue measured with 13 vs 37 levels; rule applied and recorded.
- [ ] Equivalence on 3 cyclones: field and LEC-term tables; gate passed.
- [ ] Extractor and scheduler change with tests; PRs open (lec repository, catalogue provenance).
- [ ] Both routes running (`lec-catalogue`, `lec-arco`); no cyclone computed twice.
- [ ] `RUN_02_REPORT.md` and the TASKS line on `main`.
