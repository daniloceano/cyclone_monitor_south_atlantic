# CM-05 — Run 01 report (mandate 01)

Claude Code on Danilo's Mac, 2026-12-18. Mandate: [MANDATE-01.md](MANDATE-01.md).
**Result: both parts stopped at the mandate's own stop conditions.** Nothing was run
on the catalogue data, no image was made, nothing was merged or published.

## What ran where

- **Mac:** CycloPhaser clone (`git fetch`, tag `v2.1.3`), catalogue clone (branches
  below), listings of the satellite archives over HTTPS (no data downloaded).
- **Swell** (key access, as in CM-04): catalogue clone
  `/home/danilocs/south-atlantic-cyclone-catalogue/` switched from `cm04/updated-database`
  to `main` (`ec29510`, clean). New conda env **`sacat312`** (Python 3.12,
  `pip install -e ".[phases,build,test]"`, cyclophaser 2.1.3): `pytest -q` → **45 passed**.
- **Download machine:** not used (see Part B).

## Part A — CycloPhaser: stopped at A1

- `params-track` taken from CycloPhaser tag **`v2.1.3`** (commit `b1c2df7`, "Release
  2.1.3" = PyPI 2.1.3). The file is **identical** on `master` (`742e685`). sha256
  `5aa61f2dec710029b46a47668812d14e6d552517b7bca8912a8e00fd130ccf04`. `boundary_padding:
  edge`, no `hemisphere`.
- **Stop condition hit: `load_params` refuses it.** The preset is not a flat list of
  `determine_periods` arguments; it has three top-level keys: `metadata` (calibration
  date, `cyclophaser_version: 2.0.0`, the 51 calibration cyclone ids), `filter_params`
  and `phase_params`. Checked on Swell with the real package:
  `ValueError: not arguments of cyclophaser.determine_periods: ['filter_params',
  'metadata', 'phase_params']`.
- Every key inside `filter_params` and `phase_params` is an argument of
  `determine_periods` in 2.1.3. **Suggested fix (for the child; a code change, not
  done):** let `load_params` merge `filter_params` + `phase_params` and ignore `metadata`
  (add a test with this exact layout). Then A2–A3 can run as written.
- Done anyway (provenance only): verbatim copy in `config/`, `origin_commit` and `sha256`
  in `metadata/sources.json` (kept `pending: true` with a `blocked` note), and
  `docs/phases.md` § "Results of the first run" says why there are none.
- Not done: trial run, 5-track check, full run, `phases_log.json`.
- **Catalogue PR #4 (draft):** <https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/4>
  (branch `cm05/phases-run`).

## Part B — Satellite: stopped after B1

**Why:** the open shared connection Danilo gave leads to the MASTER entry point's access
menu, not to a shell on the download machine. The menu lists the download machine, but
choosing it starts a new login there (authenticator), which the mandate forbids. Danilo's
own open session on that machine runs in his Terminal window and cannot be reused by
Claude Code.

**B1 done** (catalogue `metadata/sources.json` → `goes16_abi`, `gridsat_b1`, and
`docs/satellite.md`; both entries kept `pending` until images exist). Checked
2026-12-18 by listing the archives:

| | GOES-16 ABI | GridSat-B1 v02r01 |
|---|---|---|
| Archive | AWS `noaa-goes16` (NODD), anonymous | NCEI HTTPS folder; mirror AWS `noaa-cdr-gridsat-b1-pds`; THREDDS timed out |
| Goes back to | 2017-02-28 (test position until 2017-12-18) → use 2018 onwards | 1980-01-01 (1980: 2,905/2,920 files) → 2026 |
| Terms | NOAA NODD: open use, attribution requested, no implied endorsement, modified data not presented as original | NOAA CDR Use Agreement |
| DOI / citation | none listed | 10.7289/V59P2ZKR; Knapp et al. 2011, BAMS, 10.1175/2011BAMS3039.1 |
| Size per time | 00 UTC: CMIPF bands 09+13 ≈ 46 MB; 12 UTC: MCMIPF ≈ 355 MB (lighter than per-band 01+02+03+09+13 ≈ 533 MB) | one global file ≈ 47–58 MB |

CPTEC/INPE archive (`retangular/chNN`, 2017–2025, ~13 MB per band) is lighter but covers
only CPTEC's South America rectangle; kept as a fallback. `sat_goes` credited (MIT,
Copyright (c) 2026 Victor Ranieri, commit `0828382`).

**Not done:** B2–B5 (code, colour tables, legend JSON, sample of 40 cyclones,
measurements, projection, full run), sample images, and the mirror PR of B6 (this
repository's `goes16_abi` / `gridsat_b1` entries stay as they are until the catalogue
entries are final).

- **Catalogue PR #5 (draft):** <https://github.com/daniloceano/south-atlantic-cyclone-catalogue/pull/5>
  (branch `cm05/satellite`).

## What went wrong

- While reading the entry point's menu through the shared connection, one keystroke
  sequence opened the menu item **"Mudar password"** (change password) and an empty
  current password was sent. The system answered "senha inalterada": **nothing was
  changed**. It is one failed password-change attempt in the entry point's logs; there
  were no failed SSH logins. After that the menu was left alone.

## To unblock (decisions for the child / Danilo)

1. **Part A:** approve the loader fix above (small code PR, then re-issue A2–A4).
2. **Part B:** a way to run commands on the download machine without Claude Code
   logging in, e.g. (a) an SSH key accepted there and a jump through the open entry-point
   connection, as for the web machine in CM-04; or (b) Danilo starts the job himself
   from his open session (one command prepared in advance); or (c) **download on Swell
   directly**: checked at the end of this run, Swell reaches both archives over HTTPS
   (20 MB ranged test reads, one connection: AWS `noaa-goes16` 1.59 MB/s, NCEI GridSat
   1.71 MB/s). Rough raw volume to download and discard, from the sizes above and only
   unique 00/12 UTC times (not measured on a sample): GridSat ~27,800 files × ~52 MB ≈
   1.4 TB (≈ 10 days on one connection, fewer if parallel connections scale); GOES
   2018–2020 ~1,100 days × ~400 MB ≈ 0.44 TB (≈ 3 days on one connection). Choosing (c)
   changes the route written in the mandate, so it is the child's call.
