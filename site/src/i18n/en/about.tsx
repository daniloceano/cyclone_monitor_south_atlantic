/**
 * English texts of the About page ("Data & Methodology"). The page
 * (app/about/page.tsx) holds the layout, the registry-driven citations and the
 * bibliography; everything a reader reads as prose is here and in pt/about.tsx.
 */
import type { ReactNode } from "react";

export const about = {
  back: "← Map",
  here: "About",
  title: "Data & Methodology",
  intro:
    "This page documents the data sources, preprocessing steps, and scientific methodology underlying the South Atlantic Cyclone Monitor.",

  sourcesTitle: "Data Sources",
  sourcesIntro: (link: (text: string) => ReactNode) => (
    <>
      Grouped by what they contribute. Each group names its origin and what was done to it
      locally; the full citations are collected once in the {link("References")}. Click a group to
      open it.
    </>
  ),
  unpublished: "Includes unpublished data",
  sourceCount: (n: number) => `${n} ${n === 1 ? "source" : "sources"}`,
  loadingSources: "Loading provenance…",
  noDoi: "No DOI yet.",
  noDoiNote: "Being prepared for deposit; the identifier will appear here once published.",
  groups: {
    tracking: {
      title: "Cyclone tracking",
      lead: (
        <>
          Every cyclone shown here comes from the ERA5 cyclone-track
          database of <strong>Gramcianinov et al.</strong>, in its updated
          version, not published yet. Systems were identified by feature
          tracking of relative vorticity at 850&nbsp;hPa, spectrally
          filtered to T42 — which is what the interface calls{" "}
          <em>central relative vorticity</em>. Positions are 1-hourly
          and are not resampled; only longitudes are written in the
          −180..180 convention. A cyclone is in the catalogue when its
          genesis is over South America or when it crosses the South
          Atlantic (see <a href="#catalogue" className="text-blue-600 hover:underline">Catalogue</a>).
        </>
      ),
    },
    lec: {
      title: "Lorenz Energy Cycle",
      lead: (
        <>
          <strong>Not shown at present.</strong> The energetics
          previously shown were computed with a formula that had an
          error; they are hidden until they are recomputed with the
          corrected formula. The references below describe the method
          and the previous catalogue.
        </>
      ),
    },
    cps: {
      title: "Cyclone Phase Space",
      lead: (
        <>
          Thermal-structure diagnostics in the Hart (2003) framework —
          the thickness asymmetry <em>B</em> and the lower and upper
          thermal winds <em>V<sub>T</sub><sup>L</sup></em> and{" "}
          <em>V<sub>T</sub><sup>U</sup></em> — at two deliberately
          separate grains: a <strong>state at each timestep</strong> and
          a <strong>category for the cyclone as a whole</strong>.
          Parameters are 3-hourly and are joined to the hourly track by
          exact timestamp.
        </>
      ),
    },
    wind: {
      title: "Wind diagnostics",
      lead: (
        <>
          Per-quadrant wind extrema at <strong>10&nbsp;m</strong> and{" "}
          <strong>100&nbsp;m</strong>. Two companion datasets by the
          same author, built with the same method: for every cyclone a
          20°×20° domain is centred on the core, and within a circular
          mask of 9.5° radius — after Gaussian smoothing (σ&nbsp;=&nbsp;0.25)
          — the absolute maximum and the 99th percentile are taken in
          each of the four quadrants, at every hour of the life cycle.
          Both statistics are shown in the track panel; only the maximum
          is used to rank a whole cyclone.
        </>
      ),
    },
    phases: {
      title: "Lifecycle phases, satellite and underlying reanalysis",
      lead: (
        <>
          Lifecycle phases are assigned objectively from the vorticity
          evolution of each track. Every dataset above is ultimately
          derived from the same reanalysis. The ERA5 fields shown around
          an open cyclone (pressure, 500&nbsp;hPa height, wind at the
          surface, 500 and 250&nbsp;hPa) come from the public ARCO-ERA5
          copy at 0.7°, every 6&nbsp;h (0.25° for the notable cases). Satellite images come from
          NOAA&apos;s GOES-16 (2018–2020) and GridSat-B1 (1980–2017)
          archives.
        </>
      ),
    },
    notable: {
      title: "Notable cases",
      lead: (
        <>
          The gallery shows named cyclones with the positions, winds, pressures and classes published
          by the Brazilian Navy, by McTaggart-Cowan et al. (2006) for Catarina and by IBTrACS for
          Anita. These values are not changed or interpolated. It is a separate set: no case is linked to a
          cyclone of the catalogue. The phase space (CPS) of each case is computed by us from ERA5 and
          shown apart from the published class.
        </>
      ),
    },
  },
  /** Label of each registry entry inside its group. */
  entries: {
    catalogue: "Catalogue",
    tracking_method: "Tracking dataset and method",
    natural_earth: "Land and continent masks",
    genesis_regions: "Genesis regions",
    tracks_lec: "Previous catalogue",
    lec_method: "Method and climatology",
    cyclone_phase_space: "Classification dataset",
    wind10: "10 m",
    wind100: "100 m",
    lifecycle_phases: "Lifecycle phases",
    explosive_deepening: "Explosive cyclones",
    goes16_abi: "Satellite 2018–2020",
    gridsat_b1: "Satellite 1980–2017",
    era5: "Reanalysis",
    era5_fields: "ERA5 fields on the map",
    era5_ocean: "Wind at 0.25°, waves and sea temperature (ERA5)",
    sedimentary_basins: "Sedimentary basins",
    notable_navy: "17 cases, from Arani to Biguá",
    notable_catarina: "Catarina",
    notable_ibtracs: "Anita",
    cps_notable: "Phase space (CPS) of the cases",
  } as Record<string, string>,

  catalogue: {
    title: "Catalogue and Coverage",
    intro: (link: (text: string) => ReactNode) => (
      <>
        The tracks are those of the ERA5 database of Gramcianinov et al. From it, the{" "}
        {link("monitor's selection code")} takes every cyclone that either has its{" "}
        <strong>genesis over the South American continent</strong> or has at least one position{" "}
        <strong>over the South Atlantic</strong> — the ocean from the Equator to 60°S, between the
        South American coast and 20°E, closed at the Cape Horn meridian (67.27°W). Land and continent
        outlines are Natural Earth 1:50m polygons.
      </>
    ),
    build: (v: {
      total: string; first: number; last: number; ocean: string; continent: string;
      both: string; linked: string; step: number;
    }) => (
      <>
        This build holds <strong>{v.total}</strong> cyclones with genesis from {v.first} to {v.last}:{" "}
        {v.ocean} cross the South Atlantic, {v.continent} have their genesis over South America (
        {v.both} both). {v.linked} of them are the same cyclones as in the previous catalogue
        (identical track, checked point by point) and keep that catalogue&apos;s wind and phase-space
        data. Map lines are drawn every {v.step} hours; the track panel uses every hourly position.
      </>
    ),
    columns: ["Layer", "Cyclones", "Native step", "In this build"],
    hourly: "1-hourly",
    threeHourly: "3-hourly",
    rows: {
      track: ["Track position & central relative vorticity", "as in the catalogue"],
      phases: ["Life-cycle phases", "CycloPhaser (params-track), every cyclone"],
      satellite: [
        "Satellite images",
        "GOES-16 2018–2020 and GridSat-B1 1980–2017 (IR, water vapour)",
      ],
      lec: ["Energetics (LEC)", "being recomputed"],
      cps: ["Cyclone Phase Space", "previous catalogue only (identical tracks)"],
      wind10: ["10 m wind (quadrants)", "previous catalogue only (identical tracks)"],
      wind100: ["100 m wind (quadrants)", "previous catalogue only (identical tracks)"],
    },
    satelliteStep: "12-hourly (00, 12 UTC)",
    notShown: "not shown",
  },

  methodTitle: "Scientific Methodology",
  methodIntro: "Click a topic to open it.",
  methods: [
    {
      title: "Cyclone Tracking",
      content: (
        <>
          <p className="mb-3">
            Extratropical cyclones are identified and tracked using the TRACK algorithm (Hodges, 1999) 
            applied to 850 hPa relative vorticity fields. The algorithm detects local maxima (in the 
            Southern Hemisphere, cyclonic systems correspond to positive vorticity anomalies after 
            sign inversion) and links them across time to form coherent tracks.
          </p>
          <p>
            The interface calls this quantity{" "}
            <strong>central relative vorticity</strong>: relative
            vorticity at 850&nbsp;hPa, spectrally filtered to T42 — the
            truncation the tracking is performed at, and the origin of
            the internal column name{" "}
            <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">vor42</code>.
            It is stored as a magnitude, so values are positive
            (×10⁻⁵&nbsp;s⁻¹) for Southern-Hemisphere cyclones; the sign
            convention is not altered anywhere in the interface.
          </p>
        </>
      ),
    },
    {
      title: "Genesis Regions",
      content: (
        <>
          <p className="mb-3">
            Cyclone genesis regions follow the cyclogenesis hotspots of
            Gramcianinov et al. (2019). A cyclone is labelled with the box
            that contains its first track point (bounds inclusive); the
            boxes are those used to build the previous catalogue. The site
            shows three of them:
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>Southeast Brazil (SE-BR):</strong> 52°W–37°W, 38°S–23°S</li>
            <li><strong>La Plata River Discharge (LA-PLATA):</strong> 69°W–52°W, 38°S–23°S</li>
            <li><strong>Southeastern Argentina (ARG):</strong> 70°W–50°W, 55°S–39°S</li>
          </ul>
          <p className="mt-3">
            The region filter also offers the catalogue&apos;s two
            selection criteria: <strong>South Atlantic (ocean)</strong>{" "}
            — the track crosses the South Atlantic — and{" "}
            <strong>South America (continent)</strong> — genesis over
            the continent. A cyclone can match several options; the
            filter shows cyclones matching any selected one.
          </p>
        </>
      ),
    },
    {
      title: "Lifecycle Phases",
      content: (
        <>
          <p className="mb-3">
            Lifecycle phases are determined using the Cyclophaser algorithm (de Souza et al., JOSS 2025; 
            de Souza et al., Int. J. Climatol. 2024), which objectively identifies phase transitions 
            based on the temporal evolution of intensity:
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>Incipient:</strong> Initial development, before the system reaches significant intensity</li>
            <li><strong>Intensification:</strong> Rapid deepening phase with increasing vorticity</li>
            <li><strong>Mature:</strong> Peak intensity window (vorticity near maximum)</li>
            <li><strong>Decay:</strong> Weakening phase after the mature stage</li>
          </ul>
          <p className="mt-3 text-gray-500 text-sm">
            CycloPhaser runs on every catalogue cyclone, on the hourly T42 850 hPa
            vorticity of its track, with the package&apos;s calibration for TRACK
            (Gramcianinov) tracks (&ldquo;params-track&rdquo;). Systems that intensify
            without a mature stage, or weaken again after decaying, may show a
            <strong> residual</strong> phase. Labels are not edited by hand.
          </p>
        </>
      ),
    },
    {
      title: "Explosive Cyclones",
      content: (
        <>
          <p className="mb-3">
            An explosive cyclone is one whose central pressure falls very fast. The classic
            threshold is 24 hPa in 24 hours at 60° of latitude (Sanders &amp; Gyakum, 1980),
            smaller towards the Equator. The site uses the <strong>relative</strong> version of
            Lim &amp; Simmonds (2002): the climatological pressure of each place and time of the
            year is subtracted first, so a cyclone does not count as explosive just for moving to
            higher latitudes, where the pressure is normally lower.
          </p>
          <p className="mb-3">
            Each period of 24 hours starting at 00, 06, 12 or 18 UTC is tested, and the fastest one
            gives the rate shown in the track panel: 1 is the threshold. The pressure
            comes from ERA5, through the track database, and is not smoothed. Only periods with the pressure
            measured in the same way at the start and at the end count. Cyclones without a complete
            period are not assessed.
          </p>
          <p className="text-gray-500 text-sm">
            &ldquo;Explosive&rdquo; is a way of growing, not a type: it says nothing about the
            thermal structure (CPS). The class of a cyclone close to the threshold depends on choices
            such as the source of the pressure and the hours tested, so read the rate and not only
            yes or no. Counts are not directly comparable with studies that use the classic
            criterion or other tracks.
          </p>
        </>
      ),
    },
    {
      title: "Lorenz Energy Cycle (LEC)",
      content: (
        <>
          <p className="mb-3 bg-amber-50 border border-amber-200 rounded p-2 text-amber-900">
            Not shown at present: the energetics are being recomputed with a
            corrected formula. This description is kept for reference.
          </p>
          <p className="mb-3">
            The Lorenz Energy Cycle diagnostics quantify the energetics of each cyclone following a 
            semi-Lagrangian approach: the atmosphere is partitioned into a cyclone-centered domain 
            that moves with the system, and energy budget terms are computed relative to zonal (Az, Kz) 
            and eddy (Ae, Ke) components.
          </p>
          <p className="mb-3">
            The LEC climatology for South Atlantic cyclones is documented in De Souza et al. (2025, Climate Dynamics), 
            which provides a comprehensive analysis of the energetic patterns across different genesis regions and 
            lifecycle phases.
          </p>
          <div className="mt-3 bg-gray-50 border border-gray-200 rounded p-3 text-sm">
            <p className="font-medium mb-2">LEC Terms (sign conventions from LorenzCycleToolkit):</p>
            <ul className="space-y-1">
              <li><strong>Reservoirs:</strong> Az (zonal APE), Ae (eddy APE), Kz (zonal KE), Ke (eddy KE) — in J m⁻²</li>
              <li><strong>Conversions:</strong> Ca (Az→Ae), Ce (Ae→Ke), Cz (Az→Kz) — positive = forward direction</li>
              <li>
                <strong>Ck:</strong> positive = Ke→Kz (barotropic <em>dissipation</em>);{" "}
                <strong>negative = Kz→Ke</strong> (barotropic <em>development</em>, cyclone-growth pathway).
                This convention is from LorenzCycleToolkit (de Souza et al., JOSS 2024):
                the more negative Ck becomes, the stronger the barotropic conversion driving the cyclone.
              </li>
              <li><strong>Boundaries:</strong> BAz, BAe, BKz, BKe — net import through the moving domain boundary (W m⁻²). Positive = net import.</li>
              <li><strong>Generation:</strong> Gz (zonal APE generation from meridional heating), Ge (eddy APE generation) — in W m⁻²</li>
            </ul>
          </div>
          <p className="mt-3 text-gray-500 text-sm">
            The LEC framework follows Lorenz (1955) as applied to extratropical cyclones in the
            semi-Lagrangian formulation. The classical intensification pathway is:
            Gz→Az →(Ca)→ Ae →(Ce)→ Ke, i.e., baroclinic conversion of available potential energy
            into eddy kinetic energy. This appears as positive Ca and Ce during intensification.
          </p>
        </>
      ),
    },
    {
      title: "Cyclone Phase Space (thermal structure)",
      content: (
        <>
          <p className="mb-3">
            Every cyclone is also placed in the{" "}
            <strong>Cyclone Phase Space</strong> of Hart (2003), which
            describes a system by three numbers rather than by a name:
          </p>
          <ul className="list-disc list-inside space-y-1 mb-3">
            <li>
              <strong>B</strong> — storm-motion-relative 900–600 hPa
              thickness asymmetry (m). Large positive = frontal.
            </li>
            <li>
              <strong>V<sub>T</sub><sup>L</sup></strong> — lower-tropospheric
              thermal wind (900–600 hPa). Positive = warm core.
            </li>
            <li>
              <strong>V<sub>T</sub><sup>U</sup></strong> — upper-tropospheric
              thermal wind (600–300 hPa). Positive = warm core.
            </li>
          </ul>
          <div className="bg-gray-50 border border-gray-200 rounded p-3 text-sm mb-3">
            <p className="font-medium mb-2">
              Thresholds — de Souza et al. (2026), taking
              extratropical/tropical from Wood et al. (2023) and
              subtropical from Gozzo et al. (2014):
            </p>
            <ul className="space-y-1 font-mono text-xs">
              <li>extratropical &nbsp; B &gt; 10, VTL &lt; 0, VTU &lt; 0</li>
              <li>subtropical &nbsp;&nbsp;&nbsp; −25 &lt; B &lt; 25, VTL &gt; −50, VTU &lt; −10</li>
              <li>tropical &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; B &lt; 10, VTL &gt; 0, VTU &gt; 0</li>
            </ul>
            <p className="mt-2 text-gray-600">
              A timestep matching more than one specification is resolved
              by the precedence tropical &gt; subtropical &gt; extratropical.
            </p>
          </div>
          <p className="mb-3">
            A class only becomes a <em>state</em> of the cyclone when it is
            held for <strong>≥ 36 consecutive hours</strong> (Guishard et al.
            2009; Gozzo et al. 2014). Persistent runs are then guarded,
            because the phase space alone cannot separate a genuine
            diabatic warm core from a Shapiro–Keyser{" "}
            <strong>warm seclusion</strong>. A hybrid run is accepted only
            if the cyclone underwent <em>cyclogenesis</em> between 20°S and
            40°S (Gozzo criterion 1 — a condition on genesis, not on where
            the run happens), spent at least half the run over ocean, and
            began no more than 12 h after the cyclone&apos;s own intensity
            peak. That last clause is the physical one: a diabatically built
            warm core re-energises the system, so peak intensity follows the
            structure, whereas a secluded warm core is the terminal stage of
            a baroclinic life cycle and the peak has already passed. Of 804
            persistent hybrid runs, 271 survived and the rest were
            rejected — most for out-of-band genesis, the remainder as
            warm seclusions. Counting cyclones rather than runs,{" "}
            <strong>147</strong> had at least one run rejected as a warm
            seclusion; the interface exposes those as their own filter.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded p-3 text-sm mb-3">
            <p className="font-medium mb-1">
              Identification vs description
            </p>
            <p className="text-gray-700">
              The classes ending in{" "}
              <code className="bg-white px-1 rounded text-xs">_like</code> —{" "}
              <code className="bg-white px-1 rounded text-xs">SC_like</code>,{" "}
              <code className="bg-white px-1 rounded text-xs">TC_like</code>,{" "}
              <code className="bg-white px-1 rounded text-xs">EC_like</code> —
              are <strong>not</strong> claims that the cyclone is of that type.
              They record a structure that was shown but never sustained for
              36 h, and none of the guards above was applied to them: 68% of{" "}
              <code className="bg-white px-1 rounded text-xs">SC_like</code>{" "}
              cyclones formed outside the 20–40°S band, and both{" "}
              <code className="bg-white px-1 rounded text-xs">TC_like</code>{" "}
              systems formed at 44°S and 52°S. They are therefore filtered
              under <strong>Not sustained (&lt;36 h)</strong>, never under
              Subtropical or Tropical.
            </p>
            <p className="text-gray-700 mt-2">
              The same distinction exists per timestep. The Hart diagram
              colours each point by its <em>raw</em> threshold label, which is
              the correct thing to plot; the cyclone-level type comes from the
              guarded classification, which is the correct thing to count.
            </p>
          </div>
          <p className="text-gray-500 text-sm">
            Two caveats worth carrying: the subtropical count is
            threshold-sensitive by a factor of 6–8 across the threshold
            sets tested, so any subtropical number should be quoted with
            its threshold set attached; and the two cyclones classified{" "}
            <code className="bg-gray-100 px-1 rounded text-xs">TC</code> are{" "}
            <strong>unverified candidates</strong>, not identifications.
          </p>
        </>
      ),
    },
    {
      title: "Wind diagnostics (10 m and 100 m)",
      content: (
        <>
          <p className="mb-3">
            For every cyclone and every hour of its life cycle, a
            20°×20° domain is centred on the core. Within a circular
            mask of 9.5° radius — after Gaussian smoothing with
            σ&nbsp;=&nbsp;0.25 — two statistics are extracted{" "}
            <strong>separately in each of the four quadrants</strong>:
            the absolute maximum wind speed and the 99th percentile.
            The same procedure is applied at both heights, so the two
            levels are directly comparable.
          </p>
          <p className="mb-3">
            <strong>Maximum and 99th percentile answer different
            questions.</strong> The maximum is the single strongest grid
            point and is therefore sensitive to isolated artefacts of the
            reanalysis grid; the 99th percentile is more robust and better
            describes the broad strength of the wind field. Both are
            reported per quadrant in the track panel, and the MAX / P99
            toggle switches between them.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-3">
            <p className="text-blue-900 font-medium mb-1">
              Ranking a whole cyclone uses the maximum only
            </p>
            <p className="text-blue-800 leading-relaxed">
              When wind is the display variable, a cyclone&apos;s intensity
              is the largest of the four quadrant maxima, taken over all
              of its timesteps. That mirrors exactly how the vorticity
              intensity is defined — the peak value along the track — so
              the three display variables rank cyclones on the same
              principle. The 99th percentile is never used for this: it is
              a description of a wind field at an instant, not a measure
              of how strong a system got.
            </p>
          </div>
          <p className="mb-3">
            <strong>Distances are Euclidean degrees.</strong> The
            distance from a quadrant extremum to the cyclone centre is
            the plain hypotenuse of the longitude and latitude offsets,
            not a great-circle distance. It is reported as published.
          </p>
          <p>
            <strong>Quadrant labels are corrected for display.</strong>{" "}
            The source files label quadrants with north and south
            inverted relative to geographic convention. The stored data
            keep the original labels so they remain a faithful copy of
            the archive; the correction is applied only where a label is
            shown, so the label on screen always matches the position of
            the marker on the map.
          </p>
        </>
      ),
    },
    {
      title: "Interpolation of 3-hourly diagnostics",
      content: (
        <>
          <p className="mb-3">
            Both the LEC energetics and the phase-space parameters are
            computed at <strong>3-hourly</strong> intervals while the
            tracks are 1-hourly. Both are linearly interpolated to
            1-hourly within each track, never across track boundaries and
            never extrapolated beyond the first or last computed value.
            Each carries a provenance flag —{" "}
            <code className="bg-gray-100 px-1 rounded text-xs">lec_original</code>{" "}
            and{" "}
            <code className="bg-gray-100 px-1 rounded text-xs">cps_original</code>{" "}
            — so a computed value is always distinguishable from an
            interpolated one, in the interface and in the underlying files.
          </p>
          <p className="mb-3">
            The phase-space parameters need extra care because they feed a
            threshold classification. Structural labels at{" "}
            <strong>original</strong> timesteps are carried through
            verbatim from the upstream classifier; only interpolated
            timesteps are labelled here, by applying the thresholds above
            to the interpolated parameters. Re-deriving the labels at
            original timesteps reproduces the upstream classifier for{" "}
            <strong>100 % of 188,573 rows</strong>, which is the check that
            keeps the two consistent.
          </p>
          <p className="text-gray-500 text-sm">
            Anything persistence-based — including the ≥ 36 h gate behind
            the per-cyclone classification — is computed on the original
            3-hourly values only. Interpolated points inflate run lengths
            and must never be fed to that test.
          </p>
        </>
      ),
    },
  ] as { title: string; content: ReactNode }[],

  limitsTitle: "Known Limitations",
  limits: [
    <>
      <strong>Catalogue being rebuilt.</strong> Energetics are hidden until
      they are recomputed. Life-cycle phases cover every cyclone; wind and
      phase-space data exist only for cyclones of the previous catalogue
      whose track is identical in the new one.
    </>,
    <>Track detection depends on the tracking algorithm&apos;s sensitivity thresholds; very weak or short-lived systems may be excluded.</>,
    <>The reanalysis data (ERA5/CFSR) inherits limitations of the underlying assimilation systems, particularly in data-sparse oceanic regions.</>,
    <>
      <strong>CPS interpolation:</strong> phase-space parameters are
      interpolated to 1-hourly the same way the energetics are, but
      they feed a threshold classification. Labels at interpolated
      timesteps are derived, not computed. Use the{" "}
      <code className="bg-gray-100 px-1 rounded text-xs">cps_original</code>{" "}
      flag to restrict to computed values, and never run
      persistence-based statistics on the interpolated series.
    </>,
    <>
      <strong>CPS dataset is unpublished.</strong> It has no DOI yet
      and is copied into the repository by hand, so this part of the
      pipeline is not reproducible from a public download. The
      identifier will replace the placeholder once the Zenodo record
      is minted.
    </>,
    <>
      <strong>Subtropical counts are threshold-sensitive</strong> by a
      factor of 6–8 across the threshold sets tested. The two{" "}
      <code className="bg-gray-100 px-1 rounded text-xs">TC</code>{" "}
      cyclones are unverified candidates. The 500 km phase-space
      radius may not represent small, shallow SE-BR systems well.
    </>,
  ] as ReactNode[],

  referencesTitle: "References",
  refDatasets: "Datasets",
  refMethods: "Methods and background",
  refColours: "Colour scales",
  refNotes: [
    <>
      The subtropical/tropical threshold set attributed here to Wood et al.
      (2023) and to de Souza et al. (2026) follows the protocol documented in
      the <code className="bg-gray-100 px-1 rounded">paper_energy_patterns</code>{" "}
      project. Full bibliographic details for those two entries are pending
      alongside the CPS dataset deposit.
    </>,
    <>
      Colour scales on the map are banded. Central relative vorticity uses
      Crameri&apos;s <em>lapaz</em>, reversed (light = weak, dark blue =
      strong; MIT licence); only the colour direction is reversed, the stored
      values keep their unit and sign. Wind uses the palette of the IAG-USP
      cyclone report figures for wind speed and number of hits.
    </>,
  ] as ReactNode[],
  footer: "South Atlantic Cyclone Monitor — IAG-USP / Petrobras–CENPES Cooperation",
  code: "Source code and data pipeline:",
};

export type AboutMessages = typeof about;
