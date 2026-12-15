# CM-03 — small decisions taken inside the front

Small, reversible choices made by the child under the autonomy rule (AGENTS.md § 3.4).
Danilo's own decisions go to [DECISIONS.md](../DECISIONS.md).

| Date | Decision | Why |
|---|---|---|
| 2026-12-15 | Keep the Vercel production site running until Danilo has given the visual acceptance of the final CM-03 build; switch it off right after. | Vercel rebuilds `main` automatically, so it doubles as the place where Danilo sees the result before it goes to MASTER. MASTER is already the accepted site, so this costs nothing. |
| 2026-12-15 | Safety copy goes to a dated folder in Danilo's home on Swell, not inside any working folder. | Keeps the copy apart from the future CM-04 pipeline; nothing is overwritten. |
| 2026-12-15 | The cloud conversation cannot read or change the Vercel project's environment variables (403 from the Vercel connector). Removing `SITE_PASSWORD` and pausing therefore go through the Vercel CLI on the Mac or the dashboard. | Verified 2026-12-15. |
| 2026-12-15 | Upgrade to Next.js 15.5 (not 16). | 15.5.29 is the patched line for every advisory `npm audit` listed and needs only React 19 + React-Leaflet 5; 16 would add more changes for no security gain. Build, lint, smoke test and screenshots showed no regression. |
| 2026-12-15 | Keep OpenStreetMap tiles. | It is the only tile host MASTER's CSP allows; another host means an IT change (needs Danilo). Traffic is small and the site follows the policy's requirements (attribution, Referer, no bulk download). |
| 2026-12-15 | Script names: `build_site_data.py` and `build_consolidated_tracks.py`. | Say what each produces. Generated files (`site/public/data/sources.json`, `data/SOURCES.md`) and the hand-kept registry still quote the old name in a `generated_by` string: not changed, to leave data files untouched; they follow at the next regeneration (CM-04). |
| 2026-12-15 | Fonts about one pixel larger at every size (13/15/17 px instead of 12/14/16). | Big enough to read better without breaking the sidebar layout (checked on screenshots). Easy to adjust after Danilo sees it. |
| 2026-12-15 | Danilo could not open the Vercel site from his network and accepted the CM-03 changes without seeing it ("vamos assumir que está bom por enquanto"); he then ran mandate 02. Final visual check happens on MASTER. | His message in the CM-03 conversation, 2026-12-15. |
