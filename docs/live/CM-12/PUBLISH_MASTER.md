# CM-12 — Joint publication on MASTER (mandate 01): partial report

**NOT PUBLISHED. Copy interrupted.** State on 2026-12-24, 08:35 BRT, by Claude Code on Danilo's Mac, following
[MANDATE-01.md](MANDATE-01.md) and its amendment 1. The live site is still the previous version, unchanged.
Times are local (BRT). Host names, users and server paths are omitted.

## State by step

| Step of the mandate | State |
|---|---|
| 1. Space on the web machine | **done**: 1.2 TB and 156 million inodes free (needed: 70 GB and 2 million) |
| 2.1 Hard links of the current images | **done**: 372,268 files in the new data folder `2026-12-23-cm11` |
| 2.2 Copy of the rest | **interrupted**: 26 of 157 pieces, 9.4 of 48.5 GB, each checked against the manifest |
| 2.3 Check of all 1,230,279 files | not started; the manifest is there (sha256 `2724f6a8…c477f7`, same as Swell) |
| 3. Build | code built from `b8ee97b`, lint without problems; data links and smoke test not started |
| 4 to 7. Rollback copy, publication, verification, clean-up | not started |

| Data | Pieces arrived |
|---|---|
| JSON and other small files, `era5/meta.json` | 1 of 1 |
| `era5/msl`, `era5/u10` | 7 of 7, 11 of 11 |
| `era5/u250` | 7 of 11 (until 2006) |
| `era5/` `u500`, `v10`, `v250`, `v500`, `z500` | 0 of 50 |
| `satellite_values/` | 0 of 77 |

**It cannot be finished without Swell.**

## What happened

- **23 Dec, 07:40 to 08:06:** first pieces by the route of the mandate, at about 1 MB/s. Four arrived. Nothing was
  copied between 08:06 and 19:43 (Danilo travelling, shared session closed).
- **19:43 to 22:26:** almost no progress (0.02 to 0.1 MB/s). Claude first blamed the SSH port of the lab's entry
  machine. **That was wrong.** Swell's network card (1 Gb/s) was receiving about 81 MB/s, 75 of them from CM-06's
  `lec-arco` (64 connections).
- **22:26:** `lec-arco` paused with Danilo's authorisation, by its own stop command, with no failures. Saved resume
  point: **1990-08-30 12 UTC**. Upload from Swell rose to about 10 MB/s; 22 pieces in 9 minutes, none failed.
- **About 22:35:** the upload stopped in the middle of a piece. At 23:02 Swell and another lab machine did not answer
  the web machine either, and the entry machine's SSH port 22 refused the Mac.

**Cause not known.** Automatic blocking of Danilo's address could explain port 22, and the many connections Claude
opened that day may have contributed. It would not explain why the web machine, with another address, also lost
Swell. A network or power failure is possible too.

## To check when Swell is back

1. **`lec-arco` (CM-06): not known whether it is running.** A script on Swell was to start it again when the upload
   ended or failed, or after 10 h. If Swell was switched off, that script is gone. Tell CM-06 before starting it, so
   that it is not started twice; it resumes from its saved state.
2. The state of `lec-catalogue` (CM-06) and of the CM-14 extraction.

Then go on from piece `e_u250_2007-2010`. Estimate: about 1 h 05 min of copy at 10 MB/s with `lec-arco` paused, and
1 h to 1 h 30 min for the checks and the publication.

## Deviations

- Amendment 1 (route, pause of `lec-arco`, size of the pieces).
- Short status checks on the web machine ran over the shared session while a piece was being sent, so for moments
  there were two connections through it, not one.
- One speed test opened four connections to Swell at once for a few seconds, with synthetic data.

## Left in place

- **Web machine:** the new data folder (partial), the build, and a work folder with scripts and logs in the user's
  home.
- **Mac:** `~/cm12_transfer/` (scripts, logs, list of pieces; no data).
- **Swell:** `~/cm12_tmp/` (scripts and logs).
- **FTP:** the temporary folder with one incomplete piece (24 MB).
