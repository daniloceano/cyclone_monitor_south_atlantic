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
| T5 — Gallery of 19 notable cases, sources registered first | done, texts in review | PR #29; ERA5 fields around the 13 cases inside the catalogue period in PR #30. |
| T6 — "What am I seeing?" beside each chart and layer | done, texts in review | PR #30. |
| T7 — Projector and phone | done | PR #28. Checked in Chromium (1366 x 768, A+, iPhone 13), not on real devices. |
| T8 — Danilo's review of the texts, visual acceptance, publication with CM-10 and CM-11 | in progress | |
| T9 — Estimate of the round that completes satellite and ERA5 | done, proposal to Danilo | Below. Not run. |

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

## T9 — Round to complete the layers of the gallery (estimate, 2026-12-22)

| Part | Availability (checked) | Size |
|---|---|---|
| Satellite, 6 cases after 2021-01-07 | GOES-16 archive has 47 of the 48 published times at 00/12 UTC (missing: Raoni, 2021-06-29 12 UTC) | about 0.25 GB read (4.8 MB per time), about 5 MB stored |
| Satellite, the other 13 cases | GridSat-B1 to 2017, GOES-16 from 2018; not checked time by time | about 1 GB read, about 10 MB stored |
| ERA5, Potira, Raoni and Uba (2021) | same store as CM-11 (ends 2021-12-31) | small |
| ERA5, Yakecan, Akara and Bigua | not in the CM-11 store; in the 0.25 deg ARCO store (to 2026), which needs regridding to 0.7 deg | about 43 times, about 11 GB read |

Stored total well under 0.1 GB. Images would be centred on the published positions, so no catalogue
ID is involved. Run time is hours at most; needs a mandate for Swell and a small site change.
