# CM-07 — Handoff (draft, front still open)

**State on 2026-12-24:** method and look of the 19 notable cases approved by Danilo; **published on MASTER** the same day with CM-08
([report](PUBLISH_MASTER.md)), seen and accepted by him;
the run over the whole catalogue has **not started** (waits for CM-06). Only the section below is written so far, for the
[review report](../REVIEW_REPORT.md) asked by Danilo. It is updated as the front advances.

## Problems, assumptions, corrections and deviations

"Verified" = checked in this front against data or a test. "Reported" = said by someone or read in a text, not checked.
Details and numbers: [TASKS.md](TASKS.md) (F1–F5) and
[`docs/cps.md`](https://github.com/daniloceano/south-atlantic-cyclone-catalogue/blob/main/docs/cps.md) of the catalogue.

### Problems

| # | What happened | Effect | State | Evidence |
|---|---|---|---|---|
| P1 | The **previous** CPS used ERA5 fields one hour off in part of the record: 21 of the 29 sampled times before 1994, none of 43 later. | The new calculation does not have it. The site still shows the previous CPS where a cyclone is proven to be an old one, and `paper_energy_patterns` uses it. The effect on the class of each cyclone was **not measured**. | Verified in a sample of 72 times. Cause **not looked for** (likely: the old program took the nearest time in its file). Danilo told on 2026-12-22; no decision asked or taken about the old data. | F1 |
| P2 | One of the 72 sampled times differs in B by 0.25 m: the old program's box cut the circle at 73° S. | None on new values: the new code stops if the box does not hold the circle. | Verified | F1 |
| P3 | The new reader refused ERA5 files whose compressed blocks are out of order. | None on results; one such file would have stopped the run. The automatic checks did not show it because they **skipped** that test. Found by CM-08 and CM-14, not by this front. | Corrected; the test now runs in the checks. 400 random real files were all in order. | Catalogue PR #15 |
| P4 | The first correction of that test failed in the automatic checks and was redone. | None | Corrected before the merge | Catalogue PR #15 |
| P5 | Faults in the site preview: the page crashed with no position selected; the table overflowed its panel; a data file was regenerated wrongly. | None: all before Danilo saw the preview, nothing published. | Corrected | Site PR #34 |
| P6 | The source of the existing package CPyS could not be downloaded (blocked in the session). | The comparison with existing packages asked in the opening prompt was **not done**. | Open, see D1 | TASKS, "What did not work" |
| P7 | The live site was checked about three hours after the publication: the command that waited for its end never finished (Claude Code on the Mac). | None on the site; Danilo had no answer in the meantime. | Reported by the Mac session. The child checked the live site again from the cloud: files equal to the approved commit, six addresses as expected. | [PUBLISH_MASTER.md](PUBLISH_MASTER.md) |
| P8 | In the play of a notable case, the first position is drawn about 135 px off the centre of the map; the next ones are centred. | Visible, small. Older than this publication (CM-12). | **Open**, cause not traced. | [CM-12](../CM-12/PUBLISH_MASTER.md) |

### Assumptions and choices

| # | Assumption | Who decided | Basis and limit |
|---|---|---|---|
| A1 | Radius of 500 km, thresholds and levels of the previous data. | Danilo (2026-12-22), on Claude's recommendation | The radius matters most: 300 km keeps only 66 % of the classes and gives more tropical ones. Other radii were not tested. |
| A2 | Centre at the track or published position, not at the ERA5 pressure minimum. | Danilo, on Claude's recommendation | The minimum is 73 km away (median), up to 295 km; using it keeps 87 % of the classes. |
| A3 | Running mean of 3 times. | Danilo | He states the Akará article used 3; the plotting script in the authors' repository uses 5. He was told and advised to check with Victor; **no answer recorded**. The dates fit 3 better. |
| A4 | CPS every 3 h, though the tracks are hourly, so that the mean spans 6 h as for Akará. | Danilo approved; proposed by Claude | Shorter changes are not seen. |
| A5 | Fixed hours 00, 03 … 21 UTC instead of starting at the genesis hour, as the previous data did. | **Claude**; mentioned in the mandate and in `docs/cps.md`, **not put to Danilo** | Lets cyclones share the ERA5 fields. Up to 2 h at the start of a cyclone stay without CPS. |
| A6 | The motion comes from the previous position; a time without B takes the mean of its neighbours. | Motion: Danilo. Filling: **Claude**, as part of the mean, **not put to him as a separate point** | 23 of 165 published times had no B of their own. |
| A7 | Positions of the notable cases interpolated in a straight line to get 3-hourly values. | **Claude** for the test; Danilo then approved the image of the site, where they are drawn as hollow points and explained | The published positions are often 12 h apart; the true path between them is unknown. |
| A8 | Published "hybrid" counted as subtropical in the agreement figures. | **Claude**; recorded in F2, not mentioned in the messages to Danilo | Changes the agreement count, not the computed classes. |
| A9 | The notable cases get no single type. | Danilo, on Claude's recommendation | Several are too short for the 36 h rule. |
| A10 | The program reproduced is the one used in the Akará article. | Inferred by Claude and told to Danilo as an inference | The article does not name its program. On the article's track, our values agree with the authors' file (median difference below 1; same class in 64 of 65 times). |
| A11 | Dates of the tropical period in the article. | — | **Reported**: read through a web summary, not in the full text. |

### Corrections of what was said to Danilo

- **C1 — Method first proposed without smoothing.** Claude asked for the approval of the method before finding that the
  Akará work smooths its curve. Danilo's question about the article exposed it. The first decision card was withdrawn, the
  test was made, and a second card replaced it.
- **C2 — "All differences explained"** (checklist of 2026-12-22) was too strong: *which* times are one hour off was shown, not *why* (P1).
- **C3 — "Agrees in 598 times except one value of B"** (message of 2026-12-22): the record has two exceptions, 1.5 m and one of
  0.03 m, at the limit of the comparison.
- **C4 — Volume to read:** estimate changed from about 10 TB to 1.6 TB after the reader was improved. The time (about 9 h) rests
  on the speed measured by CM-06 and is **not yet confirmed** for this run.

### Deviations from the opening prompt

- **D1** Comparison with existing packages not done (P6); replaced by the check against the previous values and the authors' Akará values.
  Both come, by all signs, from the same program, so they show that it was reproduced, **not** that an independent program agrees.
- **D2** Added at Danilo's request: running mean, test with 3 and 5 times, full Akará track.
- **D3** The output of the run goes to the storage area, not to the catalogue folder on Swell (Danilo's decision of 2026-12-22).
- **D4** The CPS of the notable cases was made ready for the site before the catalogue run, and is held out of the joint publication.
- **D6** The run over the catalogue will use 8 to 16 connections and at most 25 MB/s, not the 48 connections planned before the outage of Swell
  (**Claude**, 2026-12-28, as caution: the cause is not known). It takes longer: perhaps 1 to 3 days instead of 9 h, a guess from CM-06's rates, to be measured
  by the sample. The first version of the program would also have kept asking for every day left with the network down; it now stops (catalogue PR #23).
- **D5** On 2026-12-24 Danilo chose to publish it, with CM-08, before the data of CM-10 and CM-11, because Swell is unreachable. The
  preview is made of images from the cloud with the live site's data, not of a site he can click.

### Results that disagree with the published class (not errors, nothing adjusted)

- With the approved method, 99 of 144 times agree. Without the mean, at the published times only, 82 of 123; the two are different samples.
- **Iba** is published as tropical and never comes out tropical. **Catarina** has no class at four times near the coast (without the mean). **Akará** leaves the
  tropical class on 18 February from 06 to 15 UTC, in the authors' values too.
- ERA5 at 0.25° weakens small systems (Catarina: about 1007 hPa against 972 published, reported by CM-12). How much this
  moves the CPS was not measured.

### Not verified so far

- Anything over the whole catalogue: only 20 tracks were tested (two of them artificial), in the cloud, not on Swell.
- Comparison with satellite images, asked in the opening prompt.
- The class of a **cyclone** (36 h rule, guards against false subtropical and tropical cases): not decided. A mean makes the
  36 h easier to meet (754 cyclones without it, 925 with 3 times, in the previous data, no guards).
- Values over high ground (Andes, Antarctica), where the 900 hPa level is below the surface and ERA5 extrapolates.
- The original papers behind the thresholds were not read again; they are cited as in the previous protocol.
- The site on a real phone, Safari or Firefox: only Chrome and a simulated phone were used.
