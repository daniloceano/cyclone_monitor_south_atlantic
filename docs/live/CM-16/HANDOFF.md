# CM-16 — Credit, texts and animation: handoff

Child conversation, 2026-12-28. Status: **closed: accepted by Danilo** ("Aceito") on the live site,
https://master.iag.usp.br/monitor/, commit `c8a6b36`. Tasks: [TASKS.md](TASKS.md). Publication:
[PUBLISH_MASTER.md](PUBLISH_MASTER.md) (2026-12-24, 19:54 BRT).

## What the front delivered (PR #40)

1. **Credit:** About cites the track database of Gramcianinov et al. (updated version, unpublished, no DOI), from
   `data/metadata/sources.json`, entry `catalogue`. The catalogue repository appears only as the selection code.
2. **"Diagrama de fase"** in every Portuguese text of the site.
3. **Methods in About** open and close like the data groups.
4. **Play** by the times of the track, the satellite images or the ERA5 fields, read from the data indexes
   ([`docs/site-texts-and-links.md`](../../site-texts-and-links.md)).
5. **IDEAS I-39** fixed: the first step of the play is centred.

## Left open, and who has it

| Item | With |
|---|---|
| Play by ERA5 for the **catalogue's** cyclones: checked with test files only, because these data are not live yet. Check it on the live site when they are | CM-10's publication ([CM-12 mandate 01](../CM-12/MANDATE-01.md)) |
| DOI, year and full author list of the updated database, when it is on Zenodo | Danilo sends the link (already open since CM-04) |
| `CITATION.cff` of the catalogue repository still names Danilo as author of that software; not changed | Danilo, if he wants |
| More frequent satellite images | IDEAS I-41 |

## Problems, assumptions and deviations

| Kind | What | Decided by |
|---|---|---|
| Assumption | "Isso é da Gramcianinov" was read as: the entry names the track database, not the selection made from it. Shown to Danilo in the preview and accepted | Claude |
| Assumption | The author line has only C. B. Gramcianinov, as in the catalogue registry; the full list is not known yet | Claude |
| Choice | The play still opens on the track; choosing satellite or ERA5 also shows that layer | Claude |
| Problem | The Mac session for the publication started in an unrelated project folder, the only one registered, and searched the history of other projects for the connection command. Nothing there was changed; explained to Danilo the same day | Claude's mistake |
| Not checked | Safari, Firefox, real phones | — |
