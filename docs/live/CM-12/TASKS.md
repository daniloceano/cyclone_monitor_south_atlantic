# CM-12 — Classroom and sharing

Opened 2026-12-22 with Danilo's authorisation ([DECISIONS.md](../DECISIONS.md)); opening
prompt from the mother conversation. Rules: [AGENTS.md](../../../AGENTS.md) (autonomy rule
of 2026-12-15). No interview: the scope came approved. Background: [IDEAS.md](../IDEAS.md)
I-24, I-25, I-27 (search only), I-30.

**Audiences:** (1) class, first-year meteorology and oceanography students; (2) research,
quick look at one case; (3) outreach to offshore, energy and insurance. The site stays
practical and light.

**Sharing the map with CM-10 and CM-11:** both have merged their site code; this front
starts from the current `main`, uses small PRs and is published on MASTER together with
them (one acceptance for Danilo). No Swell run.

**Out of scope:** density maps, click on a place, download, comparison (CM-13); wind and
wave thresholds (CM-14); live data (I-23); LEC, CPS and explosive cyclones.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Portuguese and English, one text file per language | done | PR #27. |
| T2 — Direct link (cyclone, time, layer, filters, language) | done | PR #28. |
| T3 — Play of the life cycle, synchronised with phases, satellite and ERA5 | done | PR #28. A step waits for the layers on screen, so downloads do not pile up. |
| T4 — Search by date and place | done | PR #28. |
| T5 — Gallery of 19 notable cases, sources registered first | done, texts approved | PR #29; ERA5 fields around the 13 cases inside the catalogue period in PR #30. |
| T6 — "What am I seeing?" beside each chart and layer | done, texts approved | PR #30. |
| T7 — Projector and phone | done | PR #28. Checked in Chromium (1366 x 768, A+, iPhone 13), not on real devices. |
| T8 — Danilo's review of the texts | done 2026-12-22 | No change asked. |
| T9 — Satellite and ERA5 around every notable case | done 2026-12-22 | Below. |
| T10 — Visual acceptance and publication with CM-10 and CM-11 | waiting | **2026-12-24: Danilo chose to publish CM-12 now without Swell: [MANDATE-02.md](MANDATE-02.md), authorised. Mandate 01 stays for CM-10 and CM-11.** **2026-12-24, 08:54 BRT: CM-12 published on MASTER with the previous data ([MANDATE-02.md](MANDATE-02.md)), all checks passed; waits for Danilo's visual acceptance. The joint publication (mandate 01) is still open: 26 of 157 pieces (9.4 of 48.5 GB) are on the web machine and checked; the rest, with all satellite values, needs Swell, unreachable since about 22:35 BRT on 2026-12-23. The code is built. No automatic attempt to reach Swell. CM-06's `lec-arco` was paused for the copy and may not have restarted. Details: [PUBLISH_MASTER.md](PUBLISH_MASTER.md).** Joint preview ready on 2026-12-23. [MANDATE-01.md](MANDATE-01.md) (publication) is authorised: Danilo accepted the preview on 2026-12-23. Gallery sources approved the same day: publish all 19 cases, with citation. Agreed with CM-11 on 2026-12-22: the preview of its mandate 01, Part B, serves the three fronts (one acceptance). After Danilo accepts it, CM-12 writes the joint publication mandate for MASTER and tells CM-10 and CM-11. Site PR #34 (CM-07, CPS in the gallery) stays unmerged until this publication is accepted: tell CM-07 then. Tell the mother conversation too: CM-15 opens at that moment. **2026-12-24, 10:52 BRT: mandate 03 published (`7966313`, the map follows the cyclone during the play); waits for Danilo's visual acceptance ([PUBLISH_MASTER.md](PUBLISH_MASTER.md)).** |

## Findings

- **Two older bugs fixed (PR #27):** dates without a zone were read in the reader's local time, so
  readers in Brazil saw some times 3 h late although labelled UTC; and a click on the vorticity
  chart did not select a time.
- The 17 Navy tables and Catarina's table were compared value by value with the published
  documents on 2026-12-22: no difference. Anita (IBTrACS) was not read again.
- Catarina in ERA5 at ~0.7 deg is about 1007 hPa on 2004-03-27 06 UTC against 974 hPa published.
  The gallery says that small cyclones look much weaker in ERA5.
- Conditions of use: the Navy page states CC BY-ND 3.0; Catarina's positions are Table 1 of a
  copyrighted AMS article; the IBTrACS page names no formal licence. Only positions and values
  are reproduced, with citation. Pointed out to Danilo.

## T9 — Satellite and ERA5 for the gallery (done 2026-12-22)

Danilo approved the review document on 2026-12-22 ("perfeito", no change to the texts), read as
yes to its three points: content, sources and this round. The amount to read was small (under
12 GB), so the child ran it in the cloud session instead of writing a mandate for Swell.

`scripts/build_notable_layers.py`, catalogue code at `2438284`, output in
`site/public/notable/{satellite,era5}/` (in this repository, about 61 MB):

| Part | Result |
|---|---|
| Satellite, 19 cases, every published time | 164 of 165 times, 36.1 MB. Missing: Raoni, 2021-06-29 12 UTC (no GOES-16 scan at that hour in the archive); the site shows the nearest image and says so |
| ERA5, 19 cases, at 0.25° (replaced the ~0.7° fields the same day, [decision](../DECISIONS.md) of 2026-12-22) | 165 of 165 times, 24.8 MB stored, 54 GB read, no regridding |
| Check, satellite | 12 times read again: largest difference 0.3248 K (half a step), same no-data areas |
| Check, ERA5 stored values | within half a step in every field |
| ERA5 against the published values, at the lowest published pressure of each case | Pressure within 9 hPa in 18 cases. Catarina: 1007 hPa against 972 hPa, about the same as at ~0.7° (the finer grid does not recover it). Wind weaker than published in 17 of 19 (strongest within 500 km; the published averaging period is not stated) |

### For CM-07 (CPS): what was read and where it is

- **Source:** `gs://gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3` (hourly, 0.25°,
  37 levels, no key), at the 165 published times only.
- **Kept:** `msl` (hPa), `u10`, `v10`, `z500`, `u500`, `v500`, `u250`, `v250`. **Not kept:** the other
  pressure levels, so CM-07 reads the geopotential of 900 to 300 hPa itself.
- **Where:** `site/public/notable/era5/{field}/{YYYY}/{YYYYMMDDHH}.i16.gz`, grid, offsets and times in
  `era5/meta.json`. Region 62° S to 5° N, 75° W to 0; no data further than 18° from the positions of the case.
- **Reading in Python:** `read_body` and `decode` of the catalogue's `sacatalogue.era5.encoding`, with
  `rows` and `cols` from `meta.json` (example: `compare` in `scripts/build_notable_layers.py`).
