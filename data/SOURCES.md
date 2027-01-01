<!-- GENERATED FILE — do not edit by hand.
     Source: data/metadata/sources.json
     Regenerate: python scripts/build_site_data.py -->

# Data provenance

Every dataset behind the South Atlantic Cyclone Monitor, where it came
from, which monitor variables it supplies, and what the pipeline does to
it locally.

_Generated 2027-01-01 00:50:07._

## Updated ERA5 extratropical cyclone tracks, South Atlantic (ExSAt), Gramcianinov et al.

**Authors:** Gramcianinov, Carolina B.  
**Version:** update received 2026-12-16 (no version label given)  
**Licence:** CC BY 4.0 (licence of the South Atlantic Cyclone Catalogue data, LICENSE-DATA.md in selection_repository)  
**DOI:** _not minted yet._  
> Not published yet: the author will publish it on Zenodo. The DOI, the year and the full author list are added here then. The version already published is the Mendeley Data one, listed below.  

The cyclone tracks of the monitor. The selection by South America and the South Atlantic is made by the code in selection_repository ("South Atlantic Cyclone Catalogue"). It is the monitor's population since front CM-04: every cyclone with genesis over the South American continent or at least one track point over the South Atlantic, with both criteria as flags and the genesis hotspot label.

**Monitor variables from this source**

- `track_id`
- `time`
- `lon`
- `lat`
- `vor42`
- `genesis_on_continent`
- `touches_south_atlantic`
- `genesis_region`
- `wind10 (highest 10 m wind within 6 degrees of the centre, every hour) and its longitude and latitude`

**Local transformations**

- Selection, criteria flags, genesis region and the documented date corrections of 85 monthly files: selection_repository (metadata/sources.json, gramcianinov_tracks_update).
- Read by scripts/build_site_data_from_catalogue.py; values are copied (positions rounded to 0.01 deg, vor42 to 4 decimals for display).
- Map lines thinned to one point every 6 hours plus the last point; the track panel keeps every hourly point.
- Genesis region shown only for the three hotspots SE-BR, LA-PLATA and ARG (Danilo, 2026-12-15).
- Wind (front CM-14): columns wind10, wind10_lon_source and wind10_lat_source of catalogue_points.parquet, for every cyclone; speed rounded to 2 decimals and place to 0.01 deg. The cyclone's value is the highest of its hours (max_wind10_6deg). It is also the place tested by the filter of basins.

**Conventions to respect**

- wind10: identified as the highest ERA5 10 m wind (0.25 deg) within 6 deg of the centre by comparison with ERA5 (front CM-08), not by a document of the source. 293 of 300 random points agree within 0.05 m/s; 7 are lower than ERA5, two of them by almost 4 m/s: with the centre just east of Greenwich (0 deg) the source leaves out the wind west of the meridian (checked against ERA5 on 2026-12-30, front CM-14). The 6 deg may include a neighbouring system.

## Southwestern Atlantic Cyclone Tracks and Semi-Lagrangian LEC diagnostics (1979-2020)

**Authors:** Couto de Souza, Danilo; Gramcianinov, Carolina B. (2025)  
**Repository:** Zenodo  
**Licence:** CC-BY-4.0  
**DOI:** [10.5281/zenodo.18133432](https://doi.org/10.5281/zenodo.18133432)  

The previous monitor catalogue (until front CM-04). Since CM-04 it is used only to carry phase-space data over to cyclones whose track is identical in the new catalogue (exact match, old_to_new_ids.csv of the catalogue). Its LEC terms are not shown: the formula had an error (recomputed in CM-06).

**Coverage**

- period: 1979-01-01 to 2021-01-07
- cyclones: 6789
- timesteps: 631009
- native resolution: tracks 1-hourly; LEC terms 3-hourly

**Monitor variables from this source**

- `track_id`
- `date`
- `lon`
- `lat`
- `vor42`
- `region`
- `period`
- `Az`
- `Ae`
- `Kz`
- `Ke`
- `Cz`
- `Ca`
- `Ck`
- `Ce`
- `BAz`
- `BAe`
- `BKz`
- `BKe`
- `BPhiZ`
- `BPhiE`
- `Gz`
- `Ge`
- `dAzdt`
- `dAedt`
- `dKzdt`
- `dKedt`
- `RGz`
- `RGe`
- `RKz`
- `RKe`

**Local transformations**

- Column names standardised (e.g. 'lon vor' -> 'lon', 'dAz/dt (finite diff.)' -> 'dAzdt').
- The 24 LEC terms are linearly interpolated from their native 3-hourly step to 1-hourly within each track; 'lec_original' is True on the original values. Coverage after interpolation is 97.8%, the remainder being track first/last hours where interpolation has nothing to bracket.
- No spatial or temporal subsetting.

## Atlantic extratropical cyclone tracks in 41 years of ERA5 and CFSR/CFSv2 databases

**Authors:** Gramcianinov, Carolina B.; Campos, Ricardo M.; de Camargo, Ricardo; Hodges, Kevin I.; Guedes Soares, Carlos; Peliz, Alvaro (2020)  
**Repository:** Mendeley Data  
**Version:** V4  
**Licence:** CC BY 4.0  
**DOI:** [10.17632/kwcvfr52hp.4](https://doi.org/10.17632/kwcvfr52hp.4)  

The published cyclone-tracking dataset and method behind the catalogue: feature tracking of relative vorticity at 850 hPa, spectrally filtered to T42 - which is what 'vor42' means.

**Monitor variables from this source**

- `vor42`
- `track geometry`

## Natural Earth 1:50m land and admin-0 countries

**Authors:** Natural Earth (Nathaniel Vaughn Kelso, Tom Patterson and contributors)  
**Repository:** GitHub  
**Version:** v5.1.2  
**Licence:** Public domain  
**URL:** <https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson>  

Land/ocean and South American continent masks of the catalogue's selection rule (catalogue repository); coastlines drawn by the site over the satellite values (CM-10).

**Monitor variables from this source**

- `genesis_on_continent`
- `touches_south_atlantic`
- `ne_50m_land polygon rings -> site/public/geo/coastlines_50m.json`

**Local transformations**

- site (CM-10): scripts/make_coastlines.py: rings of ne_50m_land v5.1.2 reaching south of 30 N, rounded to 0.01 deg -> site/public/geo/coastlines_50m.json (drawn in gold over the satellite values, like the coastlines in the CM-05 images)

## The properties and genesis environments of South Atlantic cyclones

**Authors:** Gramcianinov, Carolina B.; Hodges, Kevin I.; Camargo, Ricardo de (2019)  
**Published in:** Climate Dynamics, 53(7), 4115-4140  
**DOI:** [10.1007/s00382-019-04778-7](https://doi.org/10.1007/s00382-019-04778-7)  

Definition of the genesis hotspots used to label each cyclone.

**Monitor variables from this source**

- `region`

**Local transformations**

- Short codes in the source are mapped to display names: ARG -> Southeastern Argentina, LA-PLATA -> La Plata River Discharge, SE-BR -> Southeast Brazil.

## Lorenz Energy Cycle Climatology for the Southwestern Atlantic Cyclones

**Authors:** De Souza, Danilo C.; Silva Dias, Pedro L. da; Gramcianinov, Carolina B.; Camargo, Ricardo de (2025)  
**Published in:** Climate Dynamics, 63(11), 1-26  
**DOI:** [10.1007/s00382-024-07555-z](https://doi.org/10.1007/s00382-024-07555-z)  

How the semi-Lagrangian Lorenz Energy Cycle terms are computed and what they mean.

**Monitor variables from this source**

- `Az`
- `Ae`
- `Kz`
- `Ke`
- `conversion, generation, boundary and residual terms`

## CycloPhaser: A Python package for detecting extratropical cyclone life cycles

**Authors:** de Souza, Danilo C.; da Silva Dias, Pedro L.; Gramcianinov, Carolina B.; de Camargo, Ricardo (2025)  
**Published in:** Journal of Open Source Software, 10(108), 7363  
**DOI:** [10.21105/joss.07363](https://doi.org/10.21105/joss.07363)  

Objective per-timestep lifecycle phase labels derived from the vorticity evolution. Since CM-05 computed by the South Atlantic Cyclone Catalogue for every cyclone (catalogue_phases.parquet; CycloPhaser 2.1.3, calibration preset params-track).

**Monitor variables from this source**

- `phase`

**Local transformations**

- catalogue: series = -vor42 with hemisphere='southern' (vor42 stored as a positive magnitude); configuration and version in the catalogue's metadata/sources.json -> cyclophaser and phases_log.json
- site: labels copied per hourly timestep (details/{year}.json -> phase); the previous catalogue's phases are no longer shown (Danilo, 2026-12-17)

## Explosive Cyclone Development in the Southern Hemisphere and a Comparison with Northern Hemisphere Events

**Authors:** Lim, Eun-Pa; Simmonds, Ian (2002)  
**Published in:** Monthly Weather Review, 130(9), 2188-2209  
**DOI:** [10.1175/1520-0493(2002)130<2188:ECDITS>2.0.CO;2](https://doi.org/10.1175/1520-0493(2002)130<2188:ECDITS>2.0.CO;2)  

Criterion of the explosive cyclones (Danilo, 2026-12-22): the 24 h fall of central pressure, minus the change of the climatological pressure along the track, scaled by latitude, of 1 bergeron or more. Calculated by the South Atlantic Cyclone Catalogue for every cyclone; the site copies class, rate and window.

**Monitor variables from this source**

- `explosive`
- `rate`
- `window_start`

**Local transformations**

- catalogue: central pressure of the track database (ERA5), climatological pressure of 1981-2020 from ERA5; 24 h windows from 00, 06, 12 and 18 UTC, without smoothing; method and limits in the catalogue's docs/explosive.md, entry era5_arco_025_hourly of its metadata/sources.json
- catalogue: windows whose pressure was not measured in the same way at both ends are measured again at the vorticity centre from ERA5, and left out when below 1 bergeron
- site: scripts/build_explosive.py copies docs/live/CM-08/explosive_final.csv.gz to site/public/explosive/explosive.json (rate rounded to 2 decimals)

## GOES-16 Advanced Baseline Imager (ABI) Level 2 Cloud and Moisture Imagery, full disk, all bands (ABI-L2-MCMIPF)

**Authors:** NOAA / NESDIS GOES-R Program  
**Repository:** NOAA Open Data Dissemination (NODD) on AWS, bucket noaa-goes16 (anonymous HTTPS/S3 access)  
**Licence:** NOAA NODD terms (registry.opendata.aws/noaa-goes, read 2026-12-18): open to the public and can be used as desired; NOAA requests attribution for use or dissemination of unaltered NOAA data; no statement or implication of NOAA endorsement; modified data may not be presented as original, unaltered NOAA data.  
**URL:** <https://registry.opendata.aws/noaa-goes/>  

Satellite images (enhanced infrared, water vapour, true colour) of the cyclones of 2018-2020, laid on the map at the cyclone position (images at 00 and 12 UTC, marked with stars on the track). Also the notable cases of 2019-2024 in the gallery.

**Monitor variables from this source**

- `CMI_C13 (band 13, 10.3 um) -> ir`
- `CMI_C09 (band 09, 6.9 um) -> wv`
- `CMI_C01, CMI_C02, CMI_C03 (bands 1-3) + synthetic green, 12 UTC only -> tc`

**Local transformations**

- catalogue: Cyclones with genesis in 2018-2020; every 00 and 12 UTC track point
- catalogue: brightness temperature K -> degC; nearest-neighbour sampling of the ABI fixed grid on a 1024x1024 plate carree grid, 30x30 deg centred on the track position, reduced 2x2 to 512x512
- catalogue: pixels at view zenith angle > 87 deg, outside the disk or fill -> transparent
- catalogue: fixed colour tables (ir, wv) and true colour R=B02, G=0.45 B02+0.1 B03+0.45 B01, B=B01, gamma 2 (docs/satellite.md); Natural Earth coastlines, 10 deg grid; WebP quality 75
- catalogue: adapted from Victorrani/sat_goes (MIT, Copyright (c) 2026 Victor Ranieri; commit 0828382)
- catalogue: code: src/sacatalogue/satellite/, scripts/satellite/make_satellite_images.py
- site: images and data/processed/satellite_legend.json copied from the catalogue build (satellite_index.parquet -> file paths); colour bar drawn from the legend (site PR #17); in the browser each plate carree crop is resampled row by row to Web Mercator before it is laid on the map (site PR #21; display only, values unchanged)
- catalogue (CM-10): ir and wv also stored as values: brightness temperature degC on the same 512x512 crop (2x2 mean of the 1024x1024 nearest ABI samples), 8-bit linear code (0 = no data; 1-255 = -110 to +55 degC, step 0.65 K), gzip; satellite_values/{product}/{year}/{track_id}_{YYYYMMDDHH}.u8.gz (scripts/satellite/make_satellite_values.py, catalogue PR #8)
- site (CM-10): value crops inflated and coloured in the browser with the selected colour map (default: the catalogue tables), value under the cursor shown in degC and K; Natural Earth coastlines drawn over them; then resampled to Web Mercator as the images (display only, values unchanged)
- site (CM-12, gallery of notable cases): ir, wv and (12 UTC) tc of the 11 cases of 2019-2024 at the published times and positions, same sampling and format, read on 2026-12-22 -> site/public/notable/satellite/ (scripts/build_notable_layers.py)
- site (2026-12-24, Danilo): true colour (tc) no longer shown on the site; its images stay in the data. Infrared and water vapour shown in greyscale by default (cold/moist = white); the catalogue colour tables and turbo remain as options.

## NOAA Climate Data Record (CDR) of Gridded Satellite Data from ISCCP B1 (GridSat-B1) Infrared Channel Brightness Temperature, Version 2 (v02r01)

**Authors:** Knapp, Kenneth R.; NOAA CDR Program (2014)  
**Repository:** NOAA NCEI (HTTPS access folder); mirror on AWS bucket noaa-cdr-gridsat-b1-pds  
**Version:** v02r01  
**Licence:** NOAA CDR Use Agreement (UseAgreement_01B-02.pdf, https://www.ncei.noaa.gov/pub/data/sds/cdr/CDRs/Geostationary_IR_Channel_Brightness_Temperature/UseAgreement_01B-02.pdf)  
**DOI:** [10.7289/V59P2ZKR](https://doi.org/10.7289/V59P2ZKR)  

Satellite images (enhanced infrared, water vapour) of the cyclones of 1980-2017, laid on the map at the cyclone position (images at 00 and 12 UTC, marked with stars on the track). No true colour in this record. Also the notable cases of 2004-2017 in the gallery.

**Monitor variables from this source**

- `irwin_cdr (11 um) -> ir`
- `irwvp (6.7 um) -> wv (absent in some early files -> status not_in_file)`

**Local transformations**

- catalogue: Cyclones with genesis in 1980-2017; every 00 and 12 UTC track point
- catalogue: brightness temperature K -> degC; nearest-neighbour sampling of the 0.07 deg grid on a 1024x1024 plate carree grid, 30x30 deg centred on the track position, reduced 2x2 to 512x512
- catalogue: south of 70 S (grid edge) and fill -> transparent
- catalogue: same colour tables as GOES-16 (docs/satellite.md); Natural Earth coastlines, 10 deg grid; WebP quality 75
- catalogue: code: src/sacatalogue/satellite/, scripts/satellite/make_satellite_images.py
- site: images and data/processed/satellite_legend.json copied from the catalogue build (satellite_index.parquet -> file paths); colour bar drawn from the legend (site PR #17); in the browser each plate carree crop is resampled row by row to Web Mercator before it is laid on the map (site PR #21; display only, values unchanged)
- catalogue (CM-10): ir and wv also stored as values: brightness temperature degC on the same 512x512 crop (nearest 0.07 deg grid point), 8-bit linear code (0 = no data; 1-255 = -110 to +55 degC, step 0.65 K), gzip; satellite_values/{product}/{year}/{track_id}_{YYYYMMDDHH}.u8.gz (scripts/satellite/make_satellite_values.py, catalogue PR #8)
- site (CM-10): value crops inflated and coloured in the browser with the selected colour map (default: the catalogue tables), value under the cursor shown in degC and K; Natural Earth coastlines drawn over them; then resampled to Web Mercator as the images (display only, values unchanged)
- site (CM-12, gallery of notable cases): ir and wv of the 8 cases of 2004-2017 (Catarina and Anita every 6 h) at the published times and positions, same sampling and format, read on 2026-12-22 -> site/public/notable/satellite/ (scripts/build_notable_layers.py)
- site (2026-12-24, Danilo): infrared and water vapour shown in greyscale by default (cold/moist = white); the catalogue colour tables and turbo remain as options.

## Cyclone Phase Space classification of Southwestern Atlantic cyclones (1979-2020)

**Authors:** Rodriguez, Andres; Couto de Souza, Danilo (2026)  
**Repository:** IAG-USP, paper_energy_patterns project  
**DOI:** _not minted yet._  
> Being prepared for deposit on Zenodo. Until then it is exported by hand from the paper_energy_patterns project (scripts/cps_analysis/export_cps_for_monitor.py) into data/raw/, and is not reproducible from a public download.  

Thermal-structure diagnostics in the Hart (2003) Cyclone Phase Space, at two distinct grains: a per-timestep state and a per-cyclone category.

**Coverage**

- cyclones with cps: 6776
- cyclones total: 6789
- timesteps: 212996
- native resolution: 3-hourly

**Monitor variables from this source**

- `cps_B`
- `cps_VTL`
- `cps_VTU`
- `cps_size_km`
- `cps_dir`
- `cps_over_ocean`
- `cps_class (per-timestep raw threshold label)`
- `cps_state (per-timestep guarded persistent state)`
- `phase_class (per-cyclone category)`
- `class_kind`
- `is_identified`

**Local transformations**

- Parameters are merged onto the 1-hourly catalogue by (track_id, date); 100% of CPS keys match a catalogue row.
- B/VTL/VTU/SIZE are linearly interpolated to 1-hourly, 'dir' circularly, 'over_ocean' by fill; 'cps_original' is True on computed values. cps_class is re-derived from the thresholds at interpolated rows only.
- The 13 cyclones without a CPS series are carried explicitly with phase_class = 'no_cps_data' so a join on track_id never silently loses them.

**Conventions to respect**

- Southern-Hemisphere sign convention: VTL and VTU hold Hart's signed -V_T, so positive means warm core.
- A '*_like' class (EC_like, SC_like, TC_like) means the structure was dominant but never sustained for 36 h. It is a description of characteristics, NOT an identification: grouping SC_like under 'Subtropical' asserts something the classification explicitly refuses to assert. Use class_kind / is_identified, never a string prefix match.
- A cyclone's category (phase_class) and its state at a given hour (cps_state) are different things and are stored separately.

## Maximum and 99th percentile wind speeds at 10 meters within a Lagrangian domain centered on extratropical cyclones in the South Atlantic (1979-2020)

**Authors:** Paredes Quispe, Jonathan Aaron (2026)  
**ORCID:** 0000-0001-8660-745X  
**Affiliation:** Universidade de Sao Paulo  
**Repository:** Zenodo  
**Version:** 1.0.0  
**Date:** 2026-04-01  
**Licence:** CC-BY-4.0  
**DOI:** [10.5281/zenodo.19378255](https://doi.org/10.5281/zenodo.19378255)  
**Archive MD5:** `753030a447d337e6375bd14463ac3a23`  

Until front CM-14: Per-quadrant 10 m wind extrema at every timestep: the Wind 10 m display variable, its intensity filter, the map markers and the sidebar quadrant statistics. NOT SHOWN since front CM-14 (Danilo, 2026-12-29): the wind of the cyclones is wind10 of the track database. The files are kept and nothing of them is mixed with it.

**Coverage**

- period: 1979-2020 per the record; a 2021 directory holding one cyclone is present and consistent with the catalogue ending 2021-01-07
- track ids: 7987
- native resolution: 1-hourly

**Monitor variables from this source**

- `w10max_* (16 quadrant fields + global quadrant)`
- `w10p99_* (idem)`

**Local transformations**

- Two-pass extraction (the record is a tarball of per-year tarballs).
- Columns renamed to the standardised {prefix}{metric}_{quadrant}_{field} scheme.
- LEFT-joined onto the catalogue by (track_id, timestamp). Never interpolated: NaN is preserved where no wind record matches.
- The 1,198 track_ids present only in the wind archives are not in the energetics catalogue and are skipped.

**Conventions to respect**

- Method: a 20x20 degree Lagrangian domain centred on the cyclone core (tracked by relative vorticity at 850 hPa); absolute maxima and 99th percentiles taken within a circular mask of 9.5 degree radius after Gaussian smoothing (sigma = 0.25).
- 'dis' is a Euclidean distance in degrees, hypot(dlon, dlat) - NOT great-circle. Verified locally to 1e-14 deg.
- The Zenodo description states that mx_mx_max / mx_mx_p99 hold 'the maximum value across all quadrants'. They do not: the column holds the NAME of the quadrant carrying the extremum. Verified to be exactly the argmax of the four quadrant values over 74,242 comparisons.
- The producer's N/S quadrant labels are inverted relative to the geographic convention; the correction is applied in the presentation layer only, so stored data stay a faithful copy of the archive.

## Maximum wind speeds and 99th percentile values at 100 meters associated with extratropical cyclones in the South Atlantic (1979-2020)

**Authors:** Paredes Quispe, Jonathan Aaron (2026)  
**ORCID:** 0000-0001-8660-745X  
**Affiliation:** Universidade de Sao Paulo  
**Repository:** Zenodo  
**Version:** 1.0.0  
**Date:** 2026-03-31  
**Licence:** CC-BY-4.0  
**DOI:** [10.5281/zenodo.19353037](https://doi.org/10.5281/zenodo.19353037)  
**Archive MD5:** `4eaef49b4c53b5ef81cece06680fca31`  

Until front CM-14: Per-quadrant 100 m wind extrema at every timestep: the Wind 100 m display variable, its intensity filter, the map markers, the sidebar quadrant statistics and the sedimentary-basin wind filter. NOT SHOWN since front CM-14 (Danilo, 2026-12-29): the wind of the cyclones is wind10 of the track database. The files are kept and nothing of them is mixed with it.

**Coverage**

- period: 1979-2020 per the record; a 2021 directory holding one cyclone is present and consistent with the catalogue ending 2021-01-07
- track ids: 7987
- native resolution: 1-hourly

**Monitor variables from this source**

- `w100max_* (16 quadrant fields + global quadrant)`
- `w100p99_* (idem)`

**Local transformations**

- Identical to wind10 - the two datasets share a producer, a method and a layout.

**Conventions to respect**

- Same as wind10: 20x20 degree Lagrangian domain, 9.5 degree circular mask, Gaussian smoothing; Euclidean 'dis' in degrees; mx_mx_* is a quadrant label, not a value; inverted N/S labels corrected in the presentation layer.

## The ERA5 global reanalysis

**Authors:** Hersbach, Hans; and co-authors (2020)  
**Published in:** Quarterly Journal of the Royal Meteorological Society, 146(730), 1999-2049  
**Repository:** Copernicus Climate Data Store  
**Licence:** Licence to use Copernicus Products, replaced by CC BY 4.0 on 2025-07-02  
**DOI:** [10.1002/qj.3803](https://doi.org/10.1002/qj.3803)  

The underlying reanalysis from which the tracking, the energetics, the phase-space parameters and both wind datasets are derived. Since CM-11 the site also shows ERA5 fields around the open cyclone (entry era5_fields).

## ERA5 hourly data on pressure and single levels, 6-hourly, 13 levels, regridded to 0.703125 deg (512 x 256, first-order conservative) — ARCO-ERA5 copy prepared with WeatherBench 2

**Authors:** Hersbach, H.; Bell, B.; Berrisford, P.; et al. (ECMWF / Copernicus Climate Change Service) (2020)  
**Repository:** Google Cloud public dataset gcp-public-data-arco-era5, store ar/1959-2022-6h-512x256_equiangular_conservative.zarr (Zarr v2, anonymous HTTPS at storage.googleapis.com); store metadata created 2023-06-16  
**Version:** store as published 2023-06-16 (time 1959-01-01 to 2021-12-31 18 UTC every 6 h, 92,044 times)  
**Licence:** ERA5: Licence to use Copernicus Products, replaced for Climate Data Store products by CC-BY 4.0 on 2025-07-02 (ECMWF forum notice); ARCO-ERA5 README: use under the Copernicus licence terms, acknowledge C3S and cite ARCO-ERA5 and ERA5. Required notice: 'Contains modified Copernicus Climate Change Service information [year]. Neither the European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains.'  
**DOI:** [10.1002/qj.3803](https://doi.org/10.1002/qj.3803)  

ERA5 fields shown around the cyclone on the site (front CM-11): one regional store, 6-hourly, for the catalogue's time range. Also the 19 notable cases of the gallery (front CM-12) at 0.25 deg, at the published times.

**Monitor variables from this source**

- `mean_sea_level_pressure (Pa) -> msl (hPa)`
- `10m_u_component_of_wind, 10m_v_component_of_wind (m s-1) -> u10, v10`
- `geopotential at 500 hPa (m2 s-2) -> z500 geopotential height (m, z / 9.80665)`
- `u_component_of_wind, v_component_of_wind at 500 and 250 hPa (m s-1) -> u500, v500, u250, v250`

**Local transformations**

- Times from the catalogue's first point (floored to 6 h) to its last (rounded up to 6 h), every 6 h
- Rows with latitude <= 20.5 N kept (band 89.65 S - 20.04 N, 157 rows), all 512 longitudes; no interpolation by us
- Unit conversions only as listed in variables
- Packed as int16 (value = offset + step x code; steps 0.1 hPa, 1 m, 0.1 m s-1; error <= step / 2), row differences, gzip (format i16-delta-gzip/1, docs/era5.md)
- Site (CM-11): era5/{field}/{YYYY}/{YYYYMMDDHH}.i16.gz linked from the catalogue build with era5/meta.json; the browser fetches only the 6-hourly times of the open cyclone (nearest time to the selected timestep, at most 3 h away), samples the grid bilinearly for drawing in Web Mercator, shades wind speed in discrete bands of the site's wind palette, draws pressure (4 hPa) and 500 hPa height (6 dam) contours and wind arrows (display only, values unchanged)
- Gallery (CM-12), read on 2026-12-22 by scripts/build_notable_layers.py -> site/public/notable/era5/: all 19 cases from ar/full_37-1h-0p25deg-chunk-1.zarr-v3 of the same bucket (ERA5 0.25 deg, hourly, final data to 2026-09-30), no regridding; same fields, units and packing; region 62 S - 5 N, 75 W - 0, no data further than 18 deg from the positions of the case

## ERA5 hourly data on single levels: 10 m wind speed, waves and sea surface temperature, 0.25 deg — ARCO-ERA5 copy (Google Cloud public dataset)

**Authors:** Hersbach, H.; Bell, B.; Berrisford, P.; et al. (ECMWF / Copernicus Climate Change Service) (2020)  
**Repository:** Google Cloud public dataset gcp-public-data-arco-era5 (anonymous HTTPS at storage.googleapis.com): wind speed and SST from ar/1959-2022-6h-1440x721.zarr, waves from ar/full_37-1h-0p25deg-chunk-1.zarr-v3  
**Version:** 6-hourly store: 1959-01-01 to 2021-12-31; hourly store as read on 2026-12-22 (attributes: last_updated 2026-12-22, valid_time 1940-01-01 to 2026-09-30)  
**Licence:** ERA5: Licence to use Copernicus Products, replaced for Climate Data Store products by CC-BY 4.0 on 2025-07-02 (ECMWF forum notice); ARCO-ERA5 README: use under the Copernicus licence terms, acknowledge C3S and cite ARCO-ERA5 and ERA5. Required notice: 'Contains modified Copernicus Climate Change Service information [year]. Neither the European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains.'  
**DOI:** [10.1002/qj.3803](https://doi.org/10.1002/qj.3803)  

Extreme wind, waves and sea surface temperature around the cyclone (front CM-14).

**Monitor variables from this source**

- `10m_wind_speed (m s-1) -> ws10`
- `significant_height_of_combined_wind_waves_and_swell (m) -> hs`
- `peak_wave_period (s) -> tp`
- `mean_wave_direction (degrees, coming from) -> mwd`
- `mean_wave_period (s; m-1/m0 of the spectrum, the energy period) -> te (front CM-18, read 2026-12-31)`
- `model_bathymetry (m, constant; 999 = 999 m or more) -> depth (front CM-18, read 2026-12-31)`
- `sea_surface_temperature (K) -> sst (degC, K - 273.15)`

**Local transformations**

- Whole days of the catalogue's time range; wind and waves every 6 h, SST at 12 UTC
- Wind speed made from the monthly CDS files of u10 and v10 already on Swell (reanalysis-era5-single-levels, same grid), sqrt(u10^2 + v10^2), and compared with the ARCO-ERA5 copy (catalogue registry: era5_cds_hourly_wind_swell). On the site this holds for the years 1996, 1997, 2018 and 2019 and for the percentiles; the wind fields of the other years were made on 2026-12-30 from the ARCO-ERA5 copy (10m_wind_speed) by the catalogue's workflow ocean-fields.yml on GitHub, because the copy from Swell was too slow. In 2019 the two differ in 0.19 % of the points, never by more than 0.1 m s-1 (one step); waves and SST are identical
- Region 20 N - 75 S, 100 W - 40 E. Wind and SST at 0.25 deg; waves at 0.5 deg (every second point of the 0.25 deg copy, whose other points are interpolated from these)
- Packed as int16 (steps 0.1 m s-1, 0.05 m, 0.1 s, 2 deg, 0.05 degC; error <= step / 2), row differences, gzip (format i16-delta-gzip/1)
- Climatologies computed from the packed values: percentiles 90, 95 and 99 of ws10 and hs (whole year and each month); daily mean SST of a reference period (docs/ocean-fields.md)
- Site (CM-14): the browser fetches only the times of the open cyclone, samples the grid bilinearly (nearest point beside the coast) and shades the value, or the value compared with the climatology: percentile bands for wind and waves, difference from the daily mean for the sea temperature (display only, values unchanged)
- Site (CM-18): peak period shown as stored, by the nearest grid point; energy flux per metre of crest calculated in the browser from hs and te with the deep-water formula of ECMWF's note on wave parameters, P = rho g^2 Hs^2 Te / 64 pi (rho = 1025 kg m-3); places where the depth is less than half the deep-water wavelength g Te^2 / 2 pi are striped as not reliable
- Site (CM-13): for each cyclone at 00, 06, 12 and 18 UTC, highest ws10 and highest hs within 1000 km of the centre among the points nearer to it than to any other cyclone, and SST at the grid point nearest to the centre; packed in site/public/analysis/fields.bin.gz (steps 0.25 m s-1, 0.1 m, 0.2 degC) by scripts/build_analysis_fields.py, read from the packed fields of the live site

## Brazilian offshore sedimentary basins

**Authors:** Agencia Nacional do Petroleo, Gas Natural e Biocombustiveis (ANP)  
**Repository:** ANP Geographic Information System (gishub)  
**URL:** <https://gishub.anp.gov.br/>  

Basin polygons used by the sedimentary-basin filter.

**Coverage**

- basins: 16

**Monitor variables from this source**

- `basin id`
- `basin geometry`

**Local transformations**

- Shapefiles converted to GeoJSON; geometries repaired with make_valid(); CRS verified as EPSG:4326 with no reprojection; basin ids normalised.

## Post-event reports of tropical and subtropical cyclones in METAREA V (Arani to Biguá, 17 reports)

**Authors:** Marinha do Brasil, Centro de Hidrografia da Marinha (CHM), Serviço Meteorológico Marinho (SMM)  
**Repository:** Brazilian Navy website (one PDF per cyclone; URL, table and page of each in data/notable/cases.json)  
**Licence:** Creative Commons Attribution-NoDerivs 3.0 Unported (statement on the page above). The site reproduces, with attribution, only the published positions, winds, pressures and classes; no text or figure of the reports.  
**URL:** <https://www.marinha.mil.br/chm/dados-do-smm-monitoramento-de-ciclones>  

Positions, wind, central pressure and class of 17 cases of the gallery of notable cyclones.

**Monitor variables from this source**

- `time_utc`
- `lat`
- `lon`
- `class_original`
- `wind_kt`
- `pressure_hpa`

**Local transformations**

- transcribed from the table of each report to data/notable/positions.csv, values unchanged
- class given a code (SD, SS, TD, TS); the original wording is kept
- scripts/build_notable_cases.py -> site/public/notable/cases.json (no interpolation, no link to catalogue IDs)

## Analysis of Hurricane Catarina (2004)

**Authors:** McTaggart-Cowan, Ron; Bosart, Lance F.; Davis, Christopher A.; Atallah, Eyad H.; Gyakum, John R.; Emanuel, Kerry A. (2006)  
**Published in:** Monthly Weather Review, 134(11), 3029-3053  
**Licence:** Copyright American Meteorological Society. The site reproduces, with citation, only the positions, winds, pressures and states of Table 1 (analysis by R. Edson, University of Guam); no text or figure of the article.  
**DOI:** [10.1175/MWR3330.1](https://doi.org/10.1175/MWR3330.1)  

Track of Catarina in the gallery of notable cyclones (Table 1, p. 3034).

**Monitor variables from this source**

- `time_utc`
- `lat`
- `lon`
- `class_original`
- `wind_kt`
- `pressure_hpa`

**Local transformations**

- transcribed from Table 1 to data/notable/positions.csv, values unchanged
- states Ex, Hy, TS, H1, H2 kept as in the table (Hy = hybrid, shown as hybrid)
- scripts/build_notable_cases.py -> site/public/notable/cases.json (no interpolation, no link to catalogue IDs)

## International Best Track Archive for Climate Stewardship (IBTrACS), version 4r01

**Authors:** Gahtan, J.; Knapp, K. R.; Schreck, C. J.; Diamond, H. J.; Kossin, J. P.; Kruk, M. C. (2024)  
**Repository:** NOAA National Centers for Environmental Information  
**Version:** v04r01 (South Atlantic list)  
**Licence:** No formal licence named on the product page (read 2026-12-22): developed to support scientific research; WMO Resolution 40 is the guide for commercial use; citation of the dataset and of Knapp et al. (2010, doi:10.1175/2009BAMS2755.1) requested.  
**DOI:** [10.25921/82ty-9e16](https://doi.org/10.25921/82ty-9e16)  

Track of Anita (2010) in the gallery of notable cyclones (SID 2010067S25317).

**Monitor variables from this source**

- `ISO_TIME`
- `USA_LAT`
- `USA_LON`
- `USA_WIND`
- `USA_PRES`
- `NATURE`
- `USA_STATUS`

**Local transformations**

- the 6-hourly rows of SID 2010067S25317, USA/ATCF columns, to data/notable/positions.csv, values unchanged
- NATURE=DS, USA_STATUS=LO shown as 'not classified'
- scripts/build_notable_cases.py -> site/public/notable/cases.json (no interpolation, no link to catalogue IDs)

## Cyclone Phase Space of the 19 notable cyclones

**Authors:** Couto de Souza, Danilo (2026)  
**Repository:** GitHub: daniloceano/south-atlantic-cyclone-catalogue, scripts/cps/notable_series.py (commit 09fe17a). Protocol of the calculator by Andres Rodriguez (IAG-USP), written again  
**Version:** 2026-12-22  
**Licence:** CC-BY-4.0 (data computed here). Contains modified Copernicus Climate Change Service information 2026; neither the European Commission nor ECMWF is responsible for any use of it  
**URL:** <https://github.com/daniloceano/south-atlantic-cyclone-catalogue/blob/main/docs/cps.md>  

Phase-space class and diagram of each notable case in the gallery, beside the published class and separate from it (front CM-07).

**Monitor variables from this source**

- `B (m)`
- `VTL, VTU (positive = warm core)`
- `class of each time`

**Local transformations**

- ERA5 geopotential, hourly, 0.25 deg, 300-900 hPa every 50 hPa, from the ARCO-ERA5 store ar/full_37-1h-0p25deg-chunk-1.zarr-v3 (Google Cloud, no key), exact hours
- Every 3 h from the first to the last published position (data/notable/positions.csv); positions between two published times are interpolated linearly
- 500 km circle around the position; motion from the previous 3-hourly position
- Centred running mean of 3 times (6 h) before the class is given; times without B in the window are left out
- data/notable/cps_3hourly.csv -> scripts/build_notable_cps.py -> site/public/notable/cps.json

## Relative Oceanic Nino Index (RONI) and monthly Antarctic Oscillation (AAO) index, which is the Southern Annular Mode

**Authors:** NOAA Climate Prediction Center (2026)  
**Repository:** NOAA CPC: data/indices/RONI.ascii.txt (Last-Modified 2026-12-03) and products/precip/CWlink/daily_ao_index/aao/monthly.aao.index.b79.current.ascii; sha256 of both in site/public/analysis/modes.json  
**Version:** As read on 2027-01-01. RONI: ERSST v6, anomalies from 1991-2020; AAO: 700 hPa height, in standard deviations of the monthly index of 1979-2000  
**Licence:** Product of the US National Weather Service, public domain unless noted; cite NOAA CPC  
**URL:** <https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni>  

Phase of El Nino / La Nina and of SAM in the month of genesis, for the maps and statistics (front CM-13).

**Monitor variables from this source**

- `RONI (deg C, three-month season centred on the month) -> enso: 0 neutral, 1 weak, 2 moderate, 3 strong, negative for La Nina`
- `AAO monthly index -> samPhase: 1, 0, -1`

**Local transformations**

- RONI rounded to 0.1 as in NOAA's table; El Nino / La Nina where |RONI| >= 0.5 in at least five overlapping seasons in a row, searched in the series since 1950
- Strength of each month: 0.5-0.9 weak, 1.0-1.4 moderate, 1.5 or more strong
- SAM positive at >= 1, negative at <= -1
- scripts/build_climate_modes.py -> site/public/analysis/modes.json (1979-2020)

---

## Further references

- Hart, Robert E. (2003). *A cyclone phase space derived from thermal wind and thermal asymmetry*. Monthly Weather Review, 131(4), 585-616. [10.1175/1520-0493(2003)131<0585:ACPSDF>2.0.CO;2](https://doi.org/10.1175/1520-0493(2003)131<0585:ACPSDF>2.0.CO;2)
  - The Cyclone Phase Space framework itself.
- Lorenz, Edward N. (1955). *Available potential energy and the maintenance of the general circulation*. Tellus, 7(2), 157-167. [10.3402/tellusa.v7i2.8796](https://doi.org/10.3402/tellusa.v7i2.8796)
  - The energy-cycle formulation the LEC diagnostics implement.
- Hodges, Kevin I. (1999). *Adaptive constraints for feature tracking*. Monthly Weather Review, 127(6), 1362-1373. [10.1175/1520-0493(1999)127<1362:ACFFT>2.0.CO;2](https://doi.org/10.1175/1520-0493(1999)127<1362:ACFFT>2.0.CO;2)
  - The TRACK feature-tracking algorithm behind the cyclone catalogue.
- Gozzo, Luiz F.; da Rocha, Rosmeri P.; Reboita, Michelle S.; Sugahara, Shigetoshi (2014). *Subtropical cyclones over the southwestern South Atlantic: climatological aspects and case study*. Journal of Climate, 27(22), 8543-8562. [10.1175/JCLI-D-14-00149.1](https://doi.org/10.1175/JCLI-D-14-00149.1)
  - Source of the subtropical thresholds and of the genesis-band and ocean-fraction identification criteria.
- Guishard, Mark P.; Evans, Jenni L.; Hart, Robert E. (2009). *Atlantic subtropical storms. Part II: Climatology*. Journal of Climate, 22(13), 3574-3594. [10.1175/2008JCLI2346.1](https://doi.org/10.1175/2008JCLI2346.1)
  - Source of the 36 h persistence requirement applied to phase-space classes.
- Couto de Souza, Danilo; and co-authors (2024). *New perspectives on South Atlantic storm track through an automatic method for detecting extratropical cyclones' lifecycle*. International Journal of Climatology, 44(10), 3568-3588. [10.1002/joc.8566](https://doi.org/10.1002/joc.8566)
  - The lifecycle-phase framework and its colour convention.
- Gramcianinov, Carolina B.; Campos, Ricardo M.; Guedes Soares, Carlos; de Camargo, Ricardo (2020). *Analysis of Atlantic extratropical storm tracks characteristics in 41 years of ERA5 and CFSR/CFSv2 databases*. Ocean Engineering, 216, 108111. [10.1016/j.oceaneng.2020.108111](https://doi.org/10.1016/j.oceaneng.2020.108111)
  - Companion analysis of the tracking dataset.
- Sanders, Frederick; Gyakum, John R. (1980). *Synoptic-Dynamic Climatology of the "Bomb"*. Monthly Weather Review, 108(10), 1589-1606. [10.1175/1520-0493(1980)108<1589:SDCOT>2.0.CO;2](https://doi.org/10.1175/1520-0493(1980)108<1589:SDCOT>2.0.CO;2)
  - First definition of an explosive cyclone (24 hPa in 24 h at 60 degrees), which the relative criterion builds on.
