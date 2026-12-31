# CM-18 — Final handoff

**Published on MASTER on 2026-12-31, 16:19 BRT** ([report](PUBLISH_MASTER.md)). **Accepted by Danilo on the live site the same day, 18:31 BRT: the front is closed.**

**Delivered:** two more ERA5 layers on the map, peak period and energy flux of the waves (1979–2020, every 6 h, 0.5°), in Portuguese and
English, with explanation; stripes where the water is too shallow for the formula; the whole track line visible after a time is chosen (I-44);
a notice where the ERA5 fields end (I-45). **Origin of the waves (I-38):** separate swell and wind sea were tested and do not help; the present method stays.
**For CM-13:** no percentiles, extremes or passage hours exist for period and energy; statistics of them would have to be computed first.

**Open question for Danilo:** some waves are traced to a cyclone across land (13 % in one of eight cyclones tested, 0 to 2 % in the others;
[F4](TASKS.md)). Stopping the trace at land needs only code, no new data, but changes his rule and which waves the site shows for each cyclone.

**Left, none of it needed by the site:**

- Swell has neither the energy period nor the depth. At the next connection of any front, copy them from `~/cm18_publish/` on the Mac (961 MB) or make them again as in [the mandate](MANDATE-01.md). Until then, do not delete that folder.
- MASTER: old data folders are listed in the report, none deleted; deleting needs Danilo's authorisation. `2026-12-29-cm14` holds the data of the rollback copy.
- Not verified: Safari, Firefox and real phones; any comparison with wave buoys.

State of the tasks and findings: [TASKS.md](TASKS.md).

## Problems, assumptions, corrections and deviations

"Checked" = compared by a second method or by the child itself; "reported" = said by one side only.

### Problems

| What happened | Effect | What was done | Evidence |
|---|---|---|---|
| The period drawn smoothly between points created values that do not exist, where it jumps from one group of waves to another | None: found before the preview | Each place shows the nearest point | Seen by the child |
| The track line was hidden by the faded dots | None: found before the preview | Drawn above them; the dots can still be clicked | Checked |
| The first image of the notable cases, in the preview, had no satellite behind the line | None on the site | Image made again with Catarina | Seen by the child |
| Publication stopped at 15:33, with no open MASTER session on the Mac | About 45 minutes | Danilo opened it and it went on | Reported |
| While the files were replaced, the site could mix old and new parts | Up to 5 minutes, until 16:19 | Nothing to do | Reported |

### Assumptions and choices

| Assumption | Who decided |
|---|---|
| Energy flux with the deep-water formula and ERA5's own energy period, not an estimate from the peak period | Danilo |
| Near the coast the energy stays on the map, with stripes | Danilo |
| "Too shallow" = depth below half the wavelength, with ERA5's model depth | Claude, after measuring (F5) |
| Period layer = peak period; the energy period shows only under the cursor of the energy layer | Claude |
| Sea water density of 1025 kg/m³; colours start at 10 kW/m, in steps that grow | Claude |
| No extremes nor passage hours for period and energy | Claude: not asked |

### Limits and corrections

- The energy flux is as good as ERA5's height and period; it was not compared with measurements.
- The formula fails by up to about 17 % in the striped places, and by at most 1.9 % elsewhere. How well a 0.5° grid represents the coast was not measured.
- The origin test used eight cyclones of 2009; its control is not free of real waves of other cyclones.
- **Size:** the mother estimated under 1 GB; measured, 0.92 GB. Made on GitHub at no cost.

### Deviations from the plan

- The archive was read twice, not once: a sample for the tests of period and origin, then the one field that was chosen. The other wave fields were not kept.
- The rollback copy was made with hard links, not a full copy, so that it is exactly the site of before.

## Checks of the live site by the child (2026-12-31, after publication)

- The list of fields, the depth and four files of the energy period (1985, 2005, 2019, 2020) equal the copy made in the cloud, byte by byte.
- 20190612 on 2019-09-10 12 UTC, energy (Portuguese) and period (both languages), and 20050304 on 2005-05-14, in Chromium: no error; track line and notice of the end of the data visible.
- 103 kW/m under the cursor with 5.0 m and 8 s: by hand 98, and 90 to 106 with the rounding of the two values.
