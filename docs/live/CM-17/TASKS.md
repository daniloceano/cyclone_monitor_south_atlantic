# CM-17 — Promotional video

Opened by Danilo on 2026-12-31 ([decision](../DECISIONS.md)). A video in English
that shows what the tool does. He refines it with the child conversation.

## Tasks

| Task | State |
|---|---|
| T1. Search skills for video and marketing; check cost and licences | done |
| T2. Script, captures, soundtrack, first version | done |
| T3. Refine with Danilo | done for now: second version accepted on 2026-12-31 ("Está bom assim") |
| T4. Replace the LEC of the video by CM-06's official values | waits for CM-06 |
| T5. Compare the wind, wave and sea scenes with the site published by CM-14 | done 2026-12-31: same fields; nothing to replace |
| T5b. New with CM-14: chart of the strongest wind beside the vorticity one | done in the third version |
| T6. Statistics scene (between the named storms and the sharing scene) | done in the third version, waiting for Danilo; LEC, CPS and explosive statistics when CM-13 has them |
| T7. Release | waits for CM-06 and CM-07; date to be confirmed by Danilo |

## Third version (2027-01-01)

110.4 s. All screens of the map captured again from the published site (new menu, whole track line); LEC and CPS panels are the
same as before. New:

- **Statistics scene**, 12 s: passages within 500 km; Santos (13.9 cyclones a year); cyclone 20200575 among
  the 25,508; 20200575 beside 20190612; positive against negative SAM. El Niño is not shown, because over the whole
  year its difference is about what chance gives ([CM-13](../CM-13/HANDOFF.md)).
- **Chart of the strongest wind** in the life-cycle scene.

The page of a cyclone on the site still says that the LEC is hidden while it is recomputed; the video keeps that
notice out of the picture and shows the LEC computed for it (T4).

## Check against the published site (2026-12-31)

Seven layers captured again from MASTER (10 m wind, hours of extremes, waves, sea temperature, surface,
500 and 250 hPa) and compared with those of the video: they differ in about 0.1% of the pixels or less, all
around the track line, which the video draws on purpose. The counts of the four filters are the same.

## Second version (2026-12-31)

98.4 s. Danilo's comments on the first version:

- **Track line missing over the satellite images.** Not a fault of the captures: the site dims the line
  of the selected cyclone to 12% once a time is selected, and draws the line of the named cases in
  dark grey. In the video, the line is clear in all scenes and goes through the 57 hourly positions
  (the site's line joins 11 of them). The site was not changed; Danilo wants
  the same there, without priority, together with another task on the map (passed on to the mother).
- **Filters too fast.** From 1.2 s to 2.4 s each, closer to the menu, with a frame around the filter in use.

## First version

93.6 s, 1920×1080, 30 fps, no narration, original soundtrack. Video and captures are
in the project's files (`frentes/CM-17/`), not in the repository. Code: `video/`.

Order: a storm seen from space; "How do you study a storm like this?"; all tracks and
the name; search by date and place; filters; life cycle; satellite; pressure levels;
wind, extremes, waves and sea temperature; CPS; LEC; named storms; explanations and
sharing; address, logos and sources.

Main cyclone: 20200575 (29 June to 2 July 2020). CPS: Catarina, 2004.

## Skills, tools and licences

| Item | Use | Cost and licence |
|---|---|---|
| Remotion 4 | Makes the video from code | Free for individuals, companies of up to 3 people and non-profits |
| HyperFrames' guidance | Story, rhythm, sound; the tool itself was not used | Apache-2.0 |
| Remotion, Marketing (Anthropic), Motion Reel, video-shotcraft (skills found) | Not installed; pages of some of them were read | Free to add |
| Soundtrack | Synthesised by `video/music.py` | Ours |
| Inter font | Texts | OFL |
| Natural Earth | Base map | Public domain |

No paid service was used.

## Assumptions and limits

- **LEC of 20200575 was computed for the video**, not taken from the site, which hides
  the old values because of the error in the formula. LorenzCycleToolkit 2.0.0, public
  ERA5 (0.25°, 37 levels, every 3 hours), interpolated to hours as the site does. Az, Ae, Kz,
  Ke, Cz, Ce and Ge agree with the old values to rounding; Ca and Ck differ, as expected.
  Not reviewed by anyone else.
- The base map is Natural Earth: the site's map tiles could not be reached from the cloud.
- For sea temperature, the climatology of the day was missing; a file without data took its
  place. It affects only the text under the cursor, not the map.
- The video does not say that every cyclone has LEC or CPS. The subtropical count
  reads "of those classified so far".
- "The first hurricane recorded in the South Atlantic" (Catarina) and "Tropical storm off
  southern Brazil" (Akará) were not checked against a paper in this front.
- The sound was measured (−14.5 LUFS, peak −1.7 dBTP), not listened to.
