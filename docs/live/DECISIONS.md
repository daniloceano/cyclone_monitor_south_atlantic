# Decisions

Danilo's decisions, newest first, with date and rationale. Only Danilo makes
decisions; agents record them. Entries marked **(recorded from history)** were
reconstructed from commit messages and docs, not confirmed again in conversation.

## Open decisions (not yet taken)

| Topic | Where it will be decided | Notes |
|---|---|---|
| _(none at the moment)_ | | |


## 2027-01-01

| Decision | Rationale |
|---|---|
| **Part 2 of the video (CM-17) accepted**, first version. | Danilo, in the CM-17 conversation, 10:53 BRT. |
| **Part 1 of the video (CM-17) accepted and released**, before the LEC and the CPS end. **Part 2 asked for**: maps, comparisons and statistics, starting from a question about how cyclones behave. | Danilo, in the CM-17 conversation, 09:20 BRT. |
| **First step of CM-13 accepted on the live site, with the adjustments.** The second step (LEC, CPS, explosive cyclones) waits for CM-06, CM-07 and the two decisions of I-40. | Danilo, decision card "Aceitar", 08:41 BRT, after the publication of 22:12. |

## 2026-12-31

| Decision | Rationale |
|---|---|
| **Publish the adjustments of CM-13 on MASTER**, with El Niño / La Niña by strength (RONI) and SAM positive / negative. Phase of the month of genesis; strength of that month (1.0 and 1.5 °C as limits); SAM from ±1. | Danilo asked for both modes at 21:38 BRT and chose "Publicar" on a decision card at 21:55 BRT, with the criteria listed beside it. |
| **Wind and waves of a cyclone in the statistics (CM-13): highest value within 1000 km of the centre**, the same distance as on the map. | Danilo, 20:40 BRT: "tanto vento quanto onda seria 1000km, não?", against the child's proposal of 667 km. Articles use from 500 to 1500 km (CM-13 F4). |
| **CM-13 not accepted yet; adjustments first:** statistics of the variables available (wind, waves…; LEC and CPS later), filters that combine (order of phases, type, explosive, region) with statistics of one phase only, years as a line, comparison of two groups of filters, and a look at articles worldwide. | Danilo, 20:21 and 20:26 BRT, after seeing the first step live. |
| **Publish the first step of CM-13 on MASTER, with the downloads.** Anyone can download the tracks as a table, with the notice that their author has not published them yet. | Danilo, decision card, 19:35 BRT, after the preview. The child had recommended waiting for the author; Danilo chose to include them. |
| **Density maps count cyclones in a circle around each place** (CM-13): cyclones per year whose centre passed within a chosen distance, 500 km at the start; each cyclone counts once at each place. Not squares of 2.5°. | Danilo, decision card, 19:27 BRT. The number is read directly, the area is the same at every latitude, and the map and the click on a place always agree. |
| **CM-13 opens now with a first step:** density maps, statistics of the tracks, Data and Methods in About, downloads. LEC, CPS and explosive cyclones enter in a second step, after CM-06, CM-07 and the two decisions of I-40. Changes the decision of 2026-12-22 to open it last. | Danilo, decision card "Abrir a primeira etapa agora", 19:00 BRT: the rest of the queue waits for the LEC, and this part does not depend on it nor on Swell. |
| **Waves of a cyclone: the trace back stops at land**; done with the next site change, not in a publication of its own ([I-46](IDEAS.md)). | "Ok concordo", 18:45 BRT. A wave does not cross land; the effect is small (0 to 2 % in seven of eight cyclones, 13 % in one). |
| **CM-18 accepted on the live site and closed.** | Decision card "Aceitar", 2026-12-31, 18:31 BRT, after the publication of 16:19. |
| **CM-18: preview accepted, publication on MASTER authorised** ([mandate 01](CM-18/MANDATE-01.md)); near the coast the energy stays on the map, striped as not reliable. | Decision card "Publicar, costa com listras", 11:30 BRT. Hiding it could look like missing data. |
| **Energy flux of the waves with ERA5's own energy period**, read from the public copy, not estimated from the peak period. | Decision card, 11:23 BRT: the estimate is off by more than 20 % in about one sea point in five ([F2](CM-18/TASKS.md)). |
| **CM-14 accepted on the live site and closed.** | Decision card, 2026-12-31, 11:06 BRT, after the publication of 10:38. |
| **CM-17 opened: a promotional video of the tool, in English**, showing all its uses, made from the local site. LEC and CPS are shown on cyclones that have them, as if finished; the statistics scene is edited in when ready. Skills for video and marketing are to be searched for. | Danilo, in the project chat. He refines the video with the child while the other fronts finish. |

## 2026-12-30

| Decision | Rationale |
|---|---|
| **Front CM-18 — Period, energy and origin of the waves — authorised**, to open when CM-14 is accepted on the live site (IDEAS I-43 and I-38). Before CM-13. | Danilo's idea; "sim" to the proposal in the project chat. The two ideas read the same ERA5 wave archive, so they go together. |
| **Exception to AGENTS.md § 9, two short connections for the test build in the storage area:** CM-15 ([mandate 03](CM-15/MANDATE-03.md)), with MPAS running. It also adds up the sizes of the folders of `/home/danilocs`, other projects included, without opening files. The second connection may be scheduled once, for the early morning of 31 December. | Danilo, decision card "Liberar conexões e medição": `/home` lost 34 GB in 30 hours; the schedule, in the CM-15 conversation, so that it ends while he sleeps. Any other connection asks again. |
| **CM-14's preview accepted; publication on MASTER authorised** ([mandate 03](CM-14/MANDATE-03.md)). The numbers by quadrant stay out of the site. Two short connections to Swell are allowed for it, beside the MPAS watchers. | Decision card, 09:29 BRT. The scope of the front is met; the present site is kept for going back. |
| **Opacity 100% by default** in the satellite and ERA5 layers. | Danilo, looking at CM-14's preview. The coast is drawn over the colours, because they now hide the base map (child's choice). |
| **250 hPa wind in the colours of Alicia Bentley's maps.** | What researchers are used to, and it tells low from high levels at a glance. Bands of 10 m/s from 40 m/s, so 30 to 40 m/s no longer has colour. |
| **Extremes of 10 m wind apart from the 10 m wind**, with the definition chosen by the user (rare in the year, rare in the month, fixed limits); the hours of the passage follow it. The same for waves. | Danilo proposed it and asked the child's opinion. |
| **Side menu that can be widened by dragging its edge.** | Asked in the preview. |
| CM-14: the fields still missing on MASTER are made again from the public ERA5 by a GitHub workflow, without a third connection to Swell; it must cost nothing; the run and the publication go on unattended. | The copy from Swell was too slow (30 to 135 KB/s). |

## 2026-12-29

| Decision | Rationale |
|---|---|
| **One window for satellite and ERA5** at the left of the map, "show" as a checkbox and the options as dropdowns; arrows for the previous and next ERA5 time; **side menu that can be hidden**. To be in the next version published. | Danilo, in the project chat, 2026-12-29. Details: [CM-14's tasks](CM-14/TASKS.md), T6d. |
| **Weak wind stays without colour** (from 10 m/s in the Surface layer, 8 m/s at 0.25°). There is no land mask: the continent looks empty because the wind there is weak. | Danilo asked for no mask; told that there is none, answered "Podemos deixar como está". |
| **Wind of the cyclones on the site: only 10 m, for every cyclone, from the `wind10` column of the track database** (highest ERA5 wind at 0.25° within 6° of the centre, hourly). **The 100 m wind leaves the site.** The previous values (6,059 cyclones, 9.5° mask, smoothed) are not mixed with the new ones. Data files are kept. In CM-14. | Danilo: "usar só 10m então e remover 100m". One definition for the 25,508 cyclones, without any download. Limits to state on the site: 6° may include a neighbouring system; 7 of 300 points checked were lower than ERA5, two by almost 4 m/s, cause unknown. |
| **Exception to AGENTS.md § 9, two short connections for the copy to the storage area:** CM-15 ([mandate 02](CM-15/MANDATE-02.md)) may connect beside the MPAS watchers once to start the copy and once on the next day to bring the result. Nothing is deleted. | Danilo, decision card "Liberar as duas conexões". Any other connection asks again. |
| **Exception to AGENTS.md § 9, two more short connections:** CM-15 ([mandate 01](CM-15/MANDATE-01.md)) may connect twice on 2026-12-29 beside the MPAS watchers: one starts the inventory and the test of the storage area, the other (after 15:30, Brasília) brings the result and that of CM-14's waves. Nothing of MPAS is touched. | Danilo, decision card "Liberar as duas conexões". Any other connection asks again. |
| **Exception to AGENTS.md § 9, for two short connections only:** CM-14 (script that finishes the waves) and CM-06 (mandate 03) may connect to Swell while the watchers of Danilo's MPAS project go on, in the interval between their reads. The MPAS runs and watchers are not stopped. Any other connection asks again. | Danilo, decision card "Só agora: CM-14 e CM-06": MPAS will run for several days, and CM-06 has a deadline (31 December). |
| **Take off the map the points of maximum wind by quadrant**, with their box and dividing lines. Goes with CM-14, without urgency. The numbers of the panel and the filter by wind stay (mother's reading, reversible). | Danilo, in the project chat: the ERA5 wind field can be shown now. The panel also has the 100 m wind and the 99th percentile, which the fields do not have. |
| **CM-10 accepted and closed** (satellite as data, black and white by default, colour maps as option, click fix), on the live site. Removing the old WebP images stays for Danilo's own decision. | Danilo, CM-10 conversation: "A parte do satélite está fechada e validada". |

## 2026-12-28

| Decision | Rationale |
|---|---|
| **CM-16 accepted and closed** (credit, texts, methods that open and close, play by satellite or ERA5 times). | Danilo, on the live site: "Aceito". |
| **The LEC (`lec-arco`) may be paused once, for up to 2 hours, for the copy of the CM-10 and CM-11 data**, only if a test piece copied with it running stays below 2 MB/s. The waves are not paused. | Danilo, decision card "Pode pausar, se precisar": without it the copy might not finish; the LEC resumes from the same point and ends at most about 2 hours later. |

## 2026-12-24

| Decision | Rationale |
|---|---|
| Open **CM-16 — Credit, texts and animation**: the catalogue entry in About must credit Gramcianinov, not Danilo; "diagrama de fase" instead of "espaço de fase"; Methods open and close like Data; the play can follow the times of the satellite images or of ERA5. | Danilo, in the project chat, as a correction of the live site. |
| **When Swell is back, take true color off the site and show the satellite in black and white**, to see the structure of the cyclones (CM-10). Done in the site code on 2026-12-24: greyscale (cold/moist = white) is the default for infrared and water vapour, the true-colour button is gone and its images stay in the data; it goes live with the pending publication. | Danilo, in the project chat, with an example image. |
| **Explosive cyclones: the 24 h keep starting only at 00, 06, 12 and 18 UTC for now.** Whether to start at any hour is decided together with the review of the pressure, after the LEC (IDEAS I-40). It must not be forgotten: CM-06 cannot close, nor CM-13 open, before both are decided. | Danilo, in the project chat: "concordo em manter e decidir durante a revisão. Mas temos que garantir que isso será feito, pois vou esquecer". The two locks are the mother's way of ensuring it. |
| **CM-08 validated and closed** (explosive cyclones), on the live site. The check of the published cases and the review of the pressure stay registered (IDEAS I-40). | Danilo, decision card "Fechar agora": what is left does not appear on the site and has no date. |
| **Live site with the CPS of the 19 notable cases and the explosive cyclones accepted.** CM-07 stays open for the CPS of the whole catalogue. | Danilo, after looking at the live site ([report](CM-07/PUBLISH_MASTER.md)). |
| **Publish the CPS of the 19 notable cases (CM-07) and the explosive cyclones (CM-08) on MASTER** ([mandate 02](CM-07/MANDATE-02.md)), with the data already live, without Swell. | Danilo, decision card "Publicar os dois", after the preview images made with the live site's data. |
| **CPS of the 19 notable cases (CM-07, PR #34) and explosive cyclones (CM-08, PR #36) go ahead now**, in one preview prepared by CM-07 with CM-08, without Swell. Publication on MASTER only after Danilo sees the preview and says yes. CM-14 (PR #35) stays for later. Changes the joint preview of the three fronts and the rule "merge only after the joint publication of CM-10, CM-11 and CM-12". | Danilo, decision card of the mother: both are ready, their look is approved and they do not depend on Swell, which has no date to return. |
| **CM-12 validated and closed** (classroom and sharing), on the live site with the play fix. | Danilo, in the CM-12 conversation: "Está feito e aprovado por mim". |
| Publish **CM-12 now, without Swell** ([mandate 02](CM-12/MANDATE-02.md)), with the data already live. CM-10 and CM-11 follow with mandate 01 when Swell is back. Changes the single joint publication decided on 2026-12-23. | Danilo, decision card: Swell is unreachable with no date, and CM-12 does not depend on it. |
| **Rule for access to Swell** ([AGENTS.md § 9](../../AGENTS.md#9-access-to-swell)): one connection at a time over all sessions, no repeated attempts, nothing automatic while it is down, runs resumed one by one. | Asked for by Danilo: many connections or repeated attempts could make a possible block worse. The cause of the outage is unknown. The wording and the waiting times (15 and 30 minutes) are Claude's. |

## 2026-12-23

| Decision | Rationale |
|---|---|
| Joint preview of CM-10, CM-11 and CM-12 accepted; publish the three together on MASTER ([mandate](CM-12/MANDATE-01.md)). | One upload and one check instead of three. |
| Publish the gallery with all 19 notable cases, citing the source in each: Navy (CC BY-ND 3.0), AMS article (Catarina), IBTrACS (Anita, no formal licence). | Only data (positions, winds, pressures, classes) are used, with citation; Danilo chose this knowing the conditions of use. |
| **CM-11 validated and closed** (ERA5 fields on the site), with the accepted joint preview (build `2026-12-23-cm11`). | Danilo, decision card in the CM-11 thread, after the Mac preview (`CM-11/RUN_01_REPORT.md`, screens 10–15). |

## 2026-12-22

| Decision | Rationale |
|---|---|
| Fixed limits for wind and waves (CM-14): wind **14.4, 17.5, 20 and 25 m/s**; waves **2.5, 3, 3.5 and 4 m**. | Danilo, decision card, after a search of public sources (`CM-14/TASKS.md`, F8): Navy warnings and offloading; 25 m/s has no norm behind it, and the site says so. |
| Waves of a cyclone (CM-14): high waves are **traced back** by direction and period, and count when they were within 1000 km of the centre up to 72 h before. | Danilo, decision card: an approximation for now; a better method will be needed (IDEAS I-38). |
| Sea temperature anomaly (CM-14): difference from the **1991–2020 mean of the same time of year**; the warming trend is not removed. | Danilo, decision card: the standard reference period, easy to explain. The site says that early years tend to look colder. |
| Wind of a cyclone (CM-14): the wind **within 1000 km of the centre**; where two cyclones overlap, the nearest one. | Danilo, decision card: the signal of the cyclone fades near that distance (CM-14 F3). |
| Rare wind and waves (CM-14): compared with the **whole year (default) or with the same month, by a button**. | Danilo, decision card. The files for both are produced anyway. |
| Explosive cyclones on the site (CM-08, PR #36): **look approved** — own filter section, and in the panel how many times the threshold, the 24 h of fastest fall and a button to their middle. Publication comes after the joint one of CM-10, CM-11 and CM-12. | Danilo, on the images of the test data. |
| Explosive cyclones (CM-08): the 359 flagged cyclones **not confirmed leave the class**. Only 24 h windows with the pressure measured in one way at both ends count, so a cyclone may still enter through another window. Replaces the doubt flag. | Danilo, decision card: measured in one way, they are below the published threshold. |
| Explosive cyclones (CM-08): use the **pressure column of the track database** and flag the doubtful cyclones (a closed low at only one end of the 24 h). Revisit after the LEC run if needed. | Danilo, in conversation. A recalculation from ERA5 has one meaning everywhere but may take a neighbouring cyclone's low. |
| Explosive cyclones (CM-08): **relative criterion** (Lim and Simmonds 2002): 24 h fall of the central pressure minus the climatological pressure of the place, adjusted by latitude, 1 bergeron or more. The classic rate (Sanders and Gyakum 1980) is kept in the data. | Danilo, decision card: half of the cyclones marked by the classic criterion in the test (81 of 162) do not pass once the climatological pressure is discounted. |
| CPS of the 19 notable cases on the site (CM-07, PR #34): **look approved** — CPS class beside the published class, phase diagram per case, no single type for the cyclone. Publication comes after the joint one of CM-10, CM-11 and CM-12. | Danilo, on the image of Catarina, Iba and Akará. |
| CPS (CM-07): **method approved** for the 19 notable cases and the catalogue: 500 km radius, centre at the track position, motion from the previous position, thresholds of the previous data, computed every 3 h, running mean of 3 times. | Danilo, decision card: it reproduces the values and dates of the Akará article with the same thresholds. |
| CPS (CM-07): **centred running mean of 3 times** of B, −VTL and −VTU as the standard for every CPS; 5 times tested as a precaution. | Danilo: it is what the Akará article used. Test in [CM-07/TASKS.md](CM-07/TASKS.md), F5. |
| Open front **CM-12 — Classroom and sharing**: Portuguese/English, play button, gallery of notable cases, plain explanations, direct link, search by date and place. Runs in parallel with CM-06, CM-10 and CM-11. | Danilo agreed with the mother's proposal. Audiences: teaching, research support, outreach. No large data. |
| Notable cases come from Danilo's compilation of named and tropical systems, citing the primary sources (mostly Brazilian Navy). | The TRACK catalogue was built for extratropical cyclones and has few notable cases. |
| Show wind as a **field**, not only the point of maximum wind. Thresholds for an extreme-wind view are still open (I-28). | Danilo finds the field more informative; feasibility to be assessed. |
| ERA5 fields of the notable cases at **0.25°** instead of ~0.7° (CM-12). | Avoids the extra smoothing; few cases, little data. ERA5 itself still weakens small systems. |
| Open front **CM-07 — CPS** now, in two steps: method and test on the 19 notable cases first (small, in the cloud), then the whole catalogue on Swell after the CM-06 run. | The notable cases have published classifications, so they test the method; Swell stays free for the LEC. |
| Track density maps (CM-13): the catalogue's regional selection is an acknowledged limitation, stated beside the map, not a reason to hold it back. | Danilo accepts the bias as long as it is recognised. |
| Open **CM-08 — Explosive cyclones** and **CM-14 — Extreme wind, waves and sea surface temperature**. The LEC keeps priority on Swell. | Danilo, message to the mother. |
| **CM-13 — Maps and statistics goes to the end of the queue**, after every front that downloads or computes data (CM-06, CM-07, CM-08, CM-14). | Danilo: the statistics are then computed only once. |
| Wind and waves (CM-14) cover **the whole South Atlantic**. | Danilo: useful beyond this site. |
| Project data move to the storage area **`/p1-sto-swell/danilocs`**, made for keeping data. New large products (CM-14, CM-07) are written there from the start; runs already going (CM-06, CM-10, CM-11) finish where they are and move later. ERA5 already in that area is checked for reuse first (variables, period, grid, domain, origin). | Danilo's proposal: frees Swell. Order by the mother: moving a running job would risk it. Originals are deleted only after a verified copy and Danilo's explicit ok. |
| Front **CM-15 — Data on the storage area** authorised, to open right after the joint publication of CM-10, CM-11 and CM-12. | Danilo, message to the mother. Deleting originals still needs his specific ok. |

## 2026-12-21

| Decision | Rationale |
|---|---|
| CM-06 phases: **the site aggregates the LEC by the new CycloPhaser phases (CM-05)** for all cyclones; the article's frozen lifecycle windows stay only in the article repository (`lec-climatology-rerun`). | Danilo, CM-06 decision card: only option covering every cyclone, consistent with the phases the site already shows. |
| CM-06 reuse: **reuse an already computed corrected LEC only when the 3-hourly track (times and positions) and the run configuration are identical** to the new catalogue's (criterion L2 in `CM-06/TASKS.md`); two such cyclones are recomputed as pilots to confirm equality. Everything else is computed. | Danilo, CM-06 decision card: identical inputs give identical results; saves about half a day. |
| CM-06 population: **compute the corrected LEC for all catalogue cyclones** (25,508 in the 2026-12-16 build), not a subset. The run still goes in tiers (article regions first), with no stop line. | Danilo, CM-06 decision card: the site shows every cyclone. |
| Open **CM-06 — LEC with the corrected formula** now, first, because it is the longest run; it may use all of Danilo's CDS keys. **CM-10** (satellite as data) and **CM-11** (regional ERA5 fields for the site) run in parallel and must not use the CDS keys. On Swell, CM-06 has priority for resources. | Danilo, 2026-12-21: start the slow LEC first and solve satellite and ERA5 alongside. |
| Open front **CM-11 — Regional ERA5 fields for the site**: one compact, time-chunked regional store (not per cyclone) read by the browser for the selected cyclone; first fields: surface pressure and wind, 500 hPa geopotential and wind, 250 hPa jet. | Mother's investigation (IDEAS I-21): ARCO-ERA5 cannot be read by the browser (global chunks, no CORS); a regional store keeps storage low and makes adding fields cheap. Accepted by Danilo with the parallel plan. |
| Open front **CM-10 — Satellite as data**: store brightness temperature values (compact, storm-centred, polarwx-style) instead of coloured images for infrared and water vapour, and colour them in the browser. | Danilo, 2026-12-21, after the mother's look at polarwx.com: lets the site change colour maps and show values, with small files. |

## 2026-12-18

| Decision | Rationale |
|---|---|
| Open front **CM-09 — Visual adjustments**, in parallel with CM-05 while the satellite run finishes; published on MASTER together with CM-05 in one publication. | Authorised by Danilo with his list of adjustments (2026-12-18). |
| CM-05 CycloPhaser: **run the params-track preset as version 2.1.3 reads it** (`use_filter: true` = `'auto'`, Lanczos window half the series). | The 2.1.3 documentation describes params-track with this filtering as the configuration with measured scores. Danilo, decision card. |

## 2026-12-17

| Decision | Rationale |
|---|---|
| CM-05 satellite: **GOES-16 ABI for 2018–2020 and GridSat-B1 (IR + water vapour) for 1980–2017**; **one time every 12 h, at 00 and 12 UTC**, for every cyclone, true colour only at 12 UTC. Raw data are downloaded on a machine of the Swell network. | Without GridSat 93 % of the cyclones would have no image; 12-hourly keeps the volume near 22 GB (estimate). Danilo, decision card and thread. |
| CM-05 life cycle: **the site shows only the new CycloPhaser phases**; the old phases are set aside, with no comparison. | Danilo, thread. |
| Open front **CM-05 — Life cycle (CycloPhaser) and satellite imagery**, with the scope proposed in `QUEUE.md`. | Authorised by Danilo on the mother's proposal. |
| **Make the catalogue repository (`south-atlantic-cyclone-catalogue`) public.** It holds code, documentation and small test excerpts (about 240 lines, mostly of the updated Gramcianinov database); the full data stay on Swell. Danilo changes the visibility himself (this session cannot). | The About page links to it; open code for a cited catalogue. Danilo, CM-04 thread. |
| **Close front CM-04** after his check of the live site (mandate 06); Zenodo DOI, catalogue release and GitLab mirror go to the queue as follow-ups. | Danilo, decision card in the CM-04 thread. |
| Visual acceptance of the CM-04 Mac preview (antimeridian fix included); publication on MASTER by mandate 05. | Danilo: "Conferi e tudo certo". |

## 2026-12-16

| Decision | Rationale |
|---|---|
| **Correct the dates of the 85 files of the updated Gramcianinov database whose dates are early by a constant offset, using the offset measured against Mendeley V4**; the correction is flagged per point and reversible; C. B. Gramcianinov was told; revisit if she brings new information. | Positions and vorticity identical to V4; the update's own 10 m wind matches the old ERA5 winds at V4's times (0.43 vs 1.47 m s⁻¹ at the written times; control 0.46). Danilo, CM-04 thread, after the child's explanation. |
| The month-wrap dates of the updated database (262 files) are read as the next month (reader repair, flagged). | Reading the files correctly, not a scientific change: repaired tracks are identical to V4. Done by Claude Code in mandate 02, reported to Danilo; he passed it on to the author. |

## 2026-12-15

| Decision | Rationale |
|---|---|
| **CM-04 region filter:** options SE-BR, LA-PLATA, ARG, plus "South Atlantic (ocean)" (track crosses the South Atlantic) and "South America (continent)" (genesis over the continent); the other four hotspot boxes of the old code are not shown. | Danilo, message in the CM-04 thread. The child reads the two criteria as non-exclusive (a cyclone can match both); recorded and told to Danilo. |
| **CM-04 source:** the catalogue is built from the **updated** Gramcianinov track database that Carolina Gramcianinov sends Danilo (expected 2026-12-16), not from Mendeley V4; she will publish it on Zenodo later and its DOI is added to the provenance registry then. | Mandate 01 showed the old monitor catalogue came from a newer version than V4 (2020 cyclones, different numbering). Danilo, message in the CM-04 thread. |
| **Catalogue repository licence:** code MIT, data CC BY 4.0. | Standard for citable scientific packages; the data inherit the licence of the Gramcianinov database (CC BY 4.0). Chosen by Danilo on a decision card (CM-04). |
| **CM-04 site content:** the new population is shown with tracks for all cyclones; old wind (10 m, 100 m) and CPS appear only where the cyclone is proven to be the same as an old one (identical track); the old LEC is hidden until CM-06. | Keeps the wind (no front recomputes it), never shows the wrong LEC, and links old data only with evidence. Chosen by Danilo on a decision card (CM-04). |
| **CM-04 selection masks:** South Atlantic = ocean from the Equator to 60°S, between the South American coast and 20°E, closed at 67°W in the south-west; continent = Natural Earth South America land polygon. A cyclone enters the catalogue if its first track point is over the continent or if any track point is inside the South Atlantic box; both criteria become site filters. | Simple, reproducible numbers; avoids Southern Ocean polar systems. Chosen by Danilo on a decision card (CM-04). |
| Open front **CM-04 — Full Gramcianinov database in the new catalogue repository**, with the scope proposed in `QUEUE.md`. | Authorised by Danilo on the mother's proposal. |
| **Catalogue rebuild split into fronts:** CM-04 full Gramcianinov database → CM-05 CycloPhaser + satellite → CM-06 LEC, CM-07 CPS, CM-08 explosive cyclones. Selection proposal: genesis over the South American continent **or** at least one timestep over the South Atlantic, both available as site filters. CycloPhaser uses the existing TRACK configuration calibrated for the Gramcianinov database. | Steps whose results need scientific checking (e.g. CPS against cases and satellite) get their own front; CycloPhaser and satellite need little validation. Danilo, message to the mother. |
| **Delete the Vercel project** (`cyclone-monitor-south-atlantic`). Danilo confirms it himself in the Vercel dashboard. | Nothing depends on it; MASTER validated twice. Chosen by Danilo on a decision card. |
| **The new catalogue gets its own repository** (processing, versions and its own DOI); the site repository keeps the web preprocessing and reads a published version of the catalogue. | The catalogue becomes a citable product reusable in papers, closes the CPS DOI gap (I-01) and keeps the site repository light. Chosen by Danilo on a decision card. |
| **T6: GitHub stays the working repository and the project memory; the code is mirrored one-way to the MASTER GitLab**, with documentation to the lab's standard. | Cloud conversations reach only GitHub; the lab GitLab is private and behind a login. Chosen by Danilo on a decision card. |
| **CM-03 validated and closed.** MASTER updated (CM-03 site changes, Next.js 15.5), Vercel switched off (Git disconnected, `SITE_PASSWORD` removed; project not deleted), pipeline data backed up on Swell. | Visual check of MASTER accepted by Danilo; closing confirmed by him. |
| Open front **CM-03 — Close the transition and tidy up**, with the scope proposed in `QUEUE.md`. The authorisation includes switching Vercel off (pause or disconnect, reversible) and removing `SITE_PASSWORD` from its dashboard. Deleting the Vercel project is **not** included. | Authorised by Danilo on the mother's proposal. MASTER is validated, so the fallback is no longer needed. |
| **More autonomy, broader fronts.** Each front groups everything that fits together. Danilo approves a front once (opening and scope) and validates the final delivery; inside the front, the child merges PRs into `main` itself after its checks and decides small reversible matters, recording them. Danilo is still asked for scientific decisions, anything irreversible or administrative (deleting data, switching services off, DNS, messages to IT, publishing on MASTER) and changes of scope. Rules updated in `AGENTS.md`. | Danilo does not want to approve every step (message to the mother, confirmed on a decision card, 2026-12-15). Merges into `main` do not publish the site, since MASTER is updated by hand. |
| **CM-02 validated and closed.** Site live as a static export at https://master.iag.usp.br/monitor/; Vercel kept as fallback. | Six-item acceptance check by Danilo. |
| **Close CM-02 with the current site data coming from Git** (published copy identical to Git, sha256 checked); switching the data origin to Swell moves to the future front that rebuilds the catalogue (IDEAS I-13). The tested route Swell → Mac → MASTER is the path for that front. | The current data will be replaced (full Gramcianinov catalogue, corrected LEC); moving them to Swell now would be wasted work. |
| **Do not regenerate the current site data** if their origin is not found. | Same reason: to be replaced. |

## 2026-12-13

| Decision | Rationale |
|---|---|
| **Publish on MASTER as a static export served by Apache under `/monitor/` before opening any public address** (brings forward option B). | Next.js 14.2.x has open security advisories against its server; the web machine was compromised before; a static export removes the server and needs only one Apache `Alias` from IT, as for the lab's other static projects. Decided by Danilo after stage 6. |
| **Data route Swell → MASTER web machine goes through Danilo's Mac for now** (Claude Code copies the publishable JSON on request); the web products live on the web machine, so the site does not depend on the Mac. Asking IT for a direct Swell → web-machine route is left for when automation is wanted. | No direct network path between the two machines (stage 5a); keeps IT out and the most protected machine closed; data updates are occasional. |
| **MASTER: start with Next.js running on Node** (option A); move to a **static export** (option B) later. | Danilo's choice after the stage 0 inspection: start closer to what IT prepared; static export remains the target. |
| **Login removal merged** (CM-02 T1, PR #1). | Danilo checked the Vercel preview and approved the merge. |
| **Keep contact with MASTER IT to a minimum.** Learn the environment by non-destructive inspection first; ask IT only what inspection cannot settle. | IT has many tasks and this one is not their priority. |
| **Migrate to MASTER in small stages**, each explained (what changes, which component, what it is for, how it connects), executed alone, tested and shown before the next: 0 inspect the environment → 1 minimal page → 2 minimal Next.js → 3 minimal Leaflet map → 4 minimal JSON fetched by the frontend → 5 small product published from Swell through MASTER → 6 the real frontend, reproduced without refactoring. Next.js on Node vs static export is **not decided yet**. | Danilo wants to understand each component rather than receive a finished solution. |
| **MASTER web machine security:** no `sudo` for convenience, no package installs, no changes to the web server, firewall or SSH configuration, no new open ports, no destructive commands, no credentials or host details in Git, without first understanding the environment and explaining the action. | IT reported that the machine was compromised in the past. |
| Open front **CM-02 — Migration to MASTER**, with the login removal as its first delivery. | Authorised by Danilo on the mother's proposal; migration is the current priority. |
| **Remove the site login for now** (password middleware, login page, auth API routes and the `SITE_PASSWORD` setting). Access protection will be implemented again, properly, when the future sensitive-data section exists. Execution is code, so it goes through a branch and a PR in a front (proposed as the first task of CM-02). | Current data are public and the JSON files were already reachable without the login, so it protected nothing; the old password is also visible in Git history. Removing it also unblocks a static build for MASTER. Decided by Danilo in the mother conversation. |
| **CM-01 validated and closed**: `AGENTS.md`, `QUEUE.md` and `DECISIONS.md` reflect Danilo's decisions. | Explicit validation in the CM-01 conversation. |
| Open front **CM-01 — Organise the house** (documentation only). | Authorised by Danilo on the mother's proposal. Missing `AGENTS.md`, live folder and Atlas file; password in plain text in the docs. |
| **GitHub `main` is the only project memory.** Queue, decisions, handoffs and findings live in `docs/live/`; conversation memories keep only fixed rules and pointers. | Cloud conversations cannot see Swell or each other's history; one shared place avoids drift. |
| Heavy work and data stay on **Swell**; cloud conversations do everything that needs only GitHub; anything that needs Swell runs through Claude Code on Danilo's Mac (ssh). The essentials of every Swell task are summarised on GitHub with the Swell path. | Cloud sessions have no access to Swell. |
| **Code changes go through a branch and a PR**; the child checks it and Danilo approves the merge after seeing the result. Only docs and the live folder may go straight to `main`. No force-push or history rewrite. | Danilo validates results, not code. |
| Work is organised as **fronts `CM-xx`**, orchestrated by a separate mother conversation; one child conversation per front. | Same model as the Atlas Vivo project. |
| The Monitor joins the **Atlas Vivo** panel through `docs/atlas-project.json` (`atlas-project/1`), one item per front. | Single view of fronts across projects. |
| **All current site data are public** (the repository is public). A future password-protected section with sensitive data will exist; that data never goes into the public repository nor into unprotected JSON. | Clarifies what the current login is (not) protecting. |
| **Mandatory provenance:** no new data enters the pipeline or the site without a source record (origin, authors, DOI/URL, version, access date, licence, variables, Swell path, transformations). | Scientific traceability. |
| **Priority: move hosting from Vercel to MASTER/IAG-USP.** Vercel stays as fallback until MASTER is accepted; no DNS, cutover, Vercel deletion or administrative change without authorisation. | Institutional hosting; reversible transition. |
| Science is not changed to ease deployment (CPS rules, max/p99, vorticity units and sign, LEC interpolation, IDs); scientific decisions are Danilo's. | Scientific rigour. |

## 2026-09-11 (recorded from history)

| Decision | Rationale |
|---|---|
| Map tiles switched to a keyless provider (`tile.openstreetmap.org`). | Commit "use keyless map tiles". Usage policy of that server is restrictive: see [IDEAS.md](IDEAS.md). |

## 2026-08-20 (recorded from history)

| Decision | Rationale |
|---|---|
| Integrate Wind 10 m alongside Wind 100 m; a wind level is a registry entry. Circle = 10 m, square = 100 m. | Generalises the wind path instead of duplicating scripts. |
| Consolidate the per-cyclone base: `tracks_by_id` + `cyclones.parquet` + `cyclone_categories.json`; per-timestep CPS state kept separate from the per-cyclone category. | One analysis product; two grains kept apart. |
| Remove the "track-only" population end to end. | Feature dropped; Gramcianinov tracking references remain as provenance. |
| `data/metadata/sources.json` is the single provenance registry; Wind 100 m authorship corrected to Paredes Quispe. | One place for provenance; fixes a wrong attribution. |
| Header variable selector (vorticity / Wind 10 m / Wind 100 m); basin filter by height (10 m / 100 m / Any = OR); `vor42` removed from the UI; About reorganised. | One choice drives colours, filter, markers and sidebar. |
| Wind intensity classifies a cyclone by the **maximum** only; p99 stays per quadrant in the track panel. | p99 describes a wind field better but does not classify a cyclone. |
| Execute the cleanup inventory (~880 MB removed) with explicit authorisation. | Record in [`docs/cleanup_inventory.md`](../cleanup_inventory.md). |

## 2026-08-12 (recorded from history)

| Decision | Rationale |
|---|---|
| Integrate Cyclone Phase Space (Hart 2003) diagnostics; `cps_class` is not interpolated, only interpolated rows are labelled by re-applying the published thresholds. | Preserve the upstream classification. |
| Pin pandas `>=2.0,<3`. | pandas 3 breaks `groupby.apply` in the preprocessing. |
