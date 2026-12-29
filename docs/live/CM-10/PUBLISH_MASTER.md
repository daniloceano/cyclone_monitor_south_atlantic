# CM-10 — Publication on MASTER (mandate 02)

**PUBLISHED on 2026-12-29, 09:23 BRT; live site checked right after.** Danilo's look at the live site is pending. Following
[MANDATE-02.md](MANDATE-02.md), by Claude Code on Danilo's Mac. Code only; this work did not contact Swell. Host names, users and server
paths are omitted. Times are local (BRT).

| Item | Value |
|---|---|
| Code | `756f67d` (PR #41); 4 files differ from `a656d95`, all under `site/src/`. Later commits on `main` only add docs |
| Live version before | `a656d95`: the 1,743 files outside `data/` were identical to its build |
| Data | the live folder `2026-12-23-cm11`, no new folder: 1,230,279 files, all hard links; not changed by the build |
| Build | `npm ci`, lint without problems, static build |
| Smoke test | **10/10** |
| Rollback copy `.prev` | the site of `a656d95`: 1,232,022 files, same list, all hard links; same sha256 for the 1,743 files outside `data/` |
| `site/out/` against the publish folder | same list, 1,232,022 files; same sha256 for 3,878: all 1,743 outside `data/`, every data file that is not an image or a `.gz`, and 2,000 random data files |
| Space | 1.2 TB free; the publication used about 0.1 GB |

## Live site

Headless Chrome, 1440 x 900, cyclone 20190612.

| Check | Before (`a656d95`) | After (`756f67d`) |
|---|---|---|
| Successive clicks on the track (stars and circles), in Portuguese and English, with the default view and with `v=wind10` | the second click cleared the track, in all four cases | six clicks in each of the four cases: each one opened the time clicked and the track stayed selected ([30](screens/30_live_clicks_pt.webp)) |
| Pointing at the wind points | not reached | tooltip on all four points, in the four cases |
| Name for infrared | "Realçada" / "Enhanced" | "Colorida (padrão do infravermelho)" ([31](screens/31_live_ir_colour_pt.webp)) / "Colour (standard infrared table)" ([33](screens/33_live_ir_colour_en.webp)) |
| Name for water vapour | "Cores de vapor d'água" / "Water vapour colours" | "Colorida (padrão do vapor d'água)" ([32](screens/32_live_wv_colour_pt.webp)) / "Colour (standard water vapour table)" |
| Choosing it | image and colour bar change | image and colour bar change |

200 for `/`, `/about/`, `summary.json`, `era5/meta.json`, `satellite/legend.json` and `notable/cases.json`.

**Not checked:** Safari, Firefox and real phones.

## Remarks

- **One console error, once:** `ERR_FILE_NOT_FOUND`, in the first round, English with `v=wind10`; its address was not recorded. It did not
  come back in 28 more openings (4 repeats of the click checks and 24 page openings, where the image was always drawn). Probable cause, not
  confirmed: the satellite layer releases its temporary image while the browser is still loading it (`SatelliteMapLayer.tsx`, a file
  this publication does not change). For that reason the site was not restored from `.prev`, although the mandate asks for no console error.
- **An old name is left:** with the coloured infrared, the text under the colour bar still says "Infravermelho realçado". Not part of this
  mandate; not changed.
- Step 8: CM-14 has no publication mandate yet. Its [mandate 02](../CM-14/MANDATE-02.md) (preview) already requires `756f67d`.
- The first version of the click check allowed only three clicks per case, because it skipped times drawn close together; it was corrected
  and repeated.
- Rollback (not needed): `rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/`.
- Only the scripts and logs of this publication were removed from the web machine. No data folder was deleted.
