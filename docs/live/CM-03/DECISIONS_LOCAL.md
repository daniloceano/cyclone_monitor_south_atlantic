# CM-03 — small decisions taken inside the front

Small, reversible choices made by the child under the autonomy rule (AGENTS.md § 3.4).
Danilo's own decisions go to [DECISIONS.md](../DECISIONS.md).

| Date | Decision | Why |
|---|---|---|
| 2026-12-15 | Keep the Vercel production site running until Danilo has given the visual acceptance of the final CM-03 build; switch it off right after. | Vercel rebuilds `main` automatically, so it doubles as the place where Danilo sees the result before it goes to MASTER. MASTER is already the accepted site, so this costs nothing. |
| 2026-12-15 | Safety copy goes to a dated folder in Danilo's home on Swell, not inside any working folder. | Keeps the copy apart from the future CM-04 pipeline; nothing is overwritten. |
| 2026-12-15 | The cloud conversation cannot read or change the Vercel project's environment variables (403 from the Vercel connector). Removing `SITE_PASSWORD` and pausing therefore go through the Vercel CLI on the Mac or the dashboard. | Verified 2026-12-15. |
