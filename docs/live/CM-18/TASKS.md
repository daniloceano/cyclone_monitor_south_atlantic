# CM-18 — Period, energy and origin of the waves

Opened 2026-12-31, authorised by Danilo on 2026-12-30 ([DECISIONS.md](../DECISIONS.md)); condition (CM-14 accepted) met the
same day. Ideas I-43 and I-38, plus I-44 and I-45 if nobody did them before. Rules: [AGENTS.md](../../../AGENTS.md).

Danilo decides the formula, the period used, the method for the origin of the waves, connections to Swell, publication and
final acceptance.

## Tasks

| Task | State | Notes |
|---|---|---|
| T1 — Which ERA5 period is the energy period; is it public | in progress | F1 |
| T2 — Energy flux with the right period against the estimate from the peak period | in progress | |
| T3 — Origin of the waves: present rule against separate swell and wind sea, 8 cyclones of 2009 | in progress | |
| T4 — List of variables, size, time, cost | to do | After T2 and T3 |
| T5 — Provenance and catalogue code | to do | |
| T6 — Site: period and energy layers, texts, whole track line (I-44), edge of the data (I-45) | to do | |
| T7 — Fields for all years, on GitHub | to do | |
| T8 — Preview, acceptance, publication | to do | |

## Findings

### F1 — The mean wave period of ERA5 is the energy period, and it is public (2026-12-31)

ECMWF's [wave parameters note](https://confluence-test.ecmwf.int/download/attachments/59774192/wave_parameters.pdf?api=v2) defines
parameter 140232 (`mwp`) as the ratio of the moments m₋₁/m₀, "commonly known as the energy mean wave period", and gives the deep-water
energy flux as P = ρg²/(64π)·Te·Hs² with this period: the formula of I-43. Read through an automatic page reader.
The public ARCO-ERA5 copy lists it (`mean_wave_period`), with total swell, wind sea, three swell partitions and the
model's depth (`model_bathymetry`).
