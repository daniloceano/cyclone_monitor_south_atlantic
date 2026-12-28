/**
 * English interface texts. The ONLY place for English interface strings: components
 * read them through useI18n() and never hold visible text of their own.
 *
 * pt/ui.tsx has the same shape (`Messages` is derived from this object), so a key
 * missing in Portuguese fails the type check. Values that depend on numbers are
 * functions and receive numbers already formatted for the language.
 */
import type { ReactNode } from "react";

const n1 = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const ui = {
  siteName: "South Atlantic Cyclone Monitor",
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  compass: { N: "N", NE: "NE", E: "E", SE: "SE", S: "S", SW: "SW", W: "W", NW: "NW" } as Record<string, string>,
  /** Quadrant names shown to the user (after the geographic correction). */
  quadrants: { NW: "NW", NE: "NE", SW: "SW", SE: "SE" } as Record<string, string>,
  hemis: { n: "N", s: "S", e: "E", w: "W" },
  language: "Language",
  loading: "Loading…",
  institutions: "Institutions",

  header: {
    display: "Display",
    displayVariable: "Display variable",
    colourBy: (label: string, unit: string) => `Colour tracks and filter intensity by ${label} (${unit})`,
    about: "About",
    map: "Map",
    largeText: "Larger text (projector)",
    normalText: "Normal text size",
    share: "Copy link",
    shareHint: "Copy a link to exactly this view: cyclone, time, layers, filters and language",
    shareDone: "Link copied",
    shareFail: "Copy the address in the browser bar",
  },

  /** Names of the display variables, by summary field. */
  vars: {
    max_vor42: { label: "Central relative vorticity", short: "Vorticity" },
    max_wind10: { label: "Wind 10 m", short: "10 m" },
    max_wind100: { label: "Wind 100 m", short: "100 m" },
  },

  /** Translations of names that come from the data files; missing keys show as stored. */
  data: {
    regions: {} as Record<string, string>,
    cpsGroups: {} as Record<string, string>,
    cpsLabels: {} as Record<string, string>,
    satellite: {} as Record<string, string>,
  },
  cpsStates: {
    extratropical: "extratropical",
    subtropical: "subtropical",
    tropical: "tropical",
    unclassified: "unclassified",
  } as Record<string, string>,

  phases: {
    incipient: "Incipient",
    intensification: "Intensification",
    mature: "Mature",
    decay: "Decay",
    residual: "Residual",
  } as Record<string, string>,

  rank: {
    "top 5%": "top 5%",
    "top 10%": "top 10%",
    "top 25%": "top 25%",
    "top 50%": "top 50%",
    "bottom 50%": "bottom 50%",
  } as Record<string, string>,

  page: {
    initMap: "Initialising map…",
    loadingData: "Loading cyclone dataset…",
    loadFailed: "Failed to load data",
    detailFailed: "Failed to load track details.",
    preprocess: (cmd: ReactNode) => <>Ensure you have run {cmd} to generate the processed data files.</>,
    partial: "Showing cyclones with genesis over South America; loading the full catalogue…",
    linkWaiting: "Opening the cyclone of the link; loading the full catalogue…",
    linkMissing: (id: string) => `The link points to cyclone ${id}, which is not in this catalogue.`,
    close: "Close",
    showPanel: "Show panel",
    showMap: "Show map",
  },

  filters: {
    title: "Filters",
    visible: (n: string) => `${n} tracks visible`,
    clearAll: "Clear all",
    year: "Year",
    month: "Month",
    region: "Region",
    intensity: (v: string) => `Intensity (${v})`,
    type: "Cyclone Type (CPS)",
    typeNote:
      "Thermal structure from the Cyclone Phase Space. A class is only assigned when it persists ≥ 36 h.",
    exactCodes: "Exact class codes",
    codeTip: (label: string, n: string) => `${label} — ${n} cyclones`,
    warmOnly: "Warm seclusion only",
    warmNote:
      "Systems with a persistent run rejected as a Shapiro–Keyser warm seclusion rather than a genuine hybrid core.",
    explosive: "Explosive cyclones",
    explosiveOnly: "Explosive only",
    explosiveNote: "Cyclones whose pressure fell very fast within 24 hours. It can happen to any type.",
    basin: "Sedimentary Basin",
    filterBy: "Filter by:",
    basinMode: { center: "Cyclone center", wind_max: "Maximum wind", any: "Center or wind" },
    basinModeTip: {
      center: "Track center passes through basin",
      wind_max: "Maximum wind position passes through basin",
      any: "Either center or maximum wind passes through basin",
    },
    windHeight: "Wind height:",
    windHeightLabel: { "10": "10 m", "100": "100 m", any: "Any" },
    windHeightTip: {
      "10": "Use the 10 m wind maximum position",
      "100": "Use the 100 m wind maximum position",
      any: "Satisfied if the 10 m OR the 100 m wind maximum enters the basin",
    },
    clearBasin: "Clear basin filter",
    heightPhrase: { "10": "10 m wind", "100": "100 m wind", any: "10 m or 100 m wind" },
    basinInfo: {
      center: () => "Tracks whose cyclone centre passes through the basin",
      wind_max: (h: string) => `Tracks whose ${h} maximum passes through the basin`,
      any: (h: string) => `Tracks whose centre or ${h} maximum passes through the basin`,
    },
  },

  intensity: {
    range: "Range",
    cutoff: "Cut-off",
    reset: "Reset",
    chart: "Intensity distribution and selection",
    minimum: "Minimum",
    from: "From",
    to: "To",
    chipTip: (q: string, v: string) => `Keep cyclones above the ${q} threshold (${v})`,
    caption: (label: string, unit: string, n: string, match: ReactNode) => (
      <>
        Peak {label.toLowerCase()} ({unit}) per cyclone, {n} tracks. {match} the current filters.
      </>
    ),
    match: (n: string) => `${n} match`,
  },

  list: {
    title: "Available Tracks",
    count: (n: number, s: string) => `${s} ${n1(n, "track", "tracks")}`,
    none: "No tracks available",
    showing: (a: string, b: string, n: string) => `Showing ${a}–${b} of ${n}`,
    genesis: "Genesis",
    lysis: "Lysis",
    notFound: "No tracks found",
    tryOther: "Try another date, place or distance",
    adjust: "Adjust filters to see tracks",
    prev: "← Prev",
    next: "Next →",
    page: (a: string, b: string) => `Page ${a} / ${b}`,
  },

  search: {
    idOrYear: "Search track ID or year…",
    byDatePlace: "Search by date and place",
    date: "Date",
    from: "From",
    to: "To (optional)",
    place: "Place",
    anyPlace: "Any place",
    custom: "Latitude and longitude…",
    lat: "Latitude",
    lon: "Longitude",
    within: "Within",
    clear: "Clear search",
    /** What the search means, shown under the fields. */
    meaning: (hasDate: boolean, hasPlace: boolean, km: string) =>
      hasDate && hasPlace
        ? `Cyclones active in these dates whose centre passed within ${km} km of the place at some point of their life (not necessarily on that date).`
        : hasPlace
          ? `Cyclones whose centre passed within ${km} km of the place.`
          : hasDate
            ? "Cyclones active in these dates (UTC)."
            : "Give a date, a place or both.",
    outside: (n: number, s: string) =>
      `${s} more ${n1(n, "cyclone matches", "cyclones match")} outside the current filters.`,
    removeFilters: "Remove filters",
    places: {
      salvador: "Salvador (Brazil)",
      vitoria: "Vitória (Brazil)",
      rio: "Rio de Janeiro (Brazil)",
      santos: "Santos (Brazil)",
      florianopolis: "Florianópolis (Brazil)",
      riogrande: "Rio Grande (Brazil)",
      montevideo: "Montevideo (Uruguay)",
      buenosaires: "Buenos Aires (Argentina)",
      mardelplata: "Mar del Plata (Argentina)",
      comodoro: "Comodoro Rivadavia (Argentina)",
    } as Record<string, string>,
  },

  player: {
    title: "Life cycle",
    play: "Play the life cycle",
    pause: "Pause",
    speed: "Speed",
    speedValue: (h: string) => `${h} h per second`,
    slow: "slow",
    normal: "normal",
    fast: "fast",
    pace: "Follow the times of",
    paceTip: "Times where the play stops. Satellite and ERA5 show that layer on the map.",
    paces: { track: "Track", satellite: "Satellite", era5: "ERA5" },
    paceNone: "no data",
    waiting: "loading the layer…",
    slider: "Time along the life cycle",
    start: "Press play to follow the cyclone from genesis to lysis",
    startCase: "Press play to follow the published positions",
  },

  panel: {
    selected: "Selected Track",
    clear: "✕ Clear",
    clearTip: "Clear selection",
    genesis: "Genesis",
    genesisLoc: "Genesis loc.",
    region: "Region",
    catalogue: "Catalogue",
    originContinent: "genesis over South America",
    originOcean: "crosses the South Atlantic",
    lysis: "Lysis",
    lysisLoc: "Lysis loc.",
    duration: "Duration",
    genesisMonth: "Genesis month",
    structure: "Structure (CPS)",
    warmSeclusion:
      "A persistent hybrid run in this cyclone was rejected as a Shapiro–Keyser warm seclusion rather than counted as subtropical.",
    explosive: "Explosive cyclone",
    explosiveValue: { no: "No", unknown: "Not assessed (too short)" },
    explosiveRate: (v: string) =>
      `The pressure at its centre fell very fast: ${v} times the threshold for an explosive cyclone.`,
    explosiveFrom: "Fastest fall, from",
    explosiveTo: "to",
    explosiveGo: "See the cyclone in the middle of these 24 h",
    peak: "Peak intensity",
    rank: (v: string) => `Rank (${v})`,
    peakNote: (n: string) =>
      `Wind values are the largest quadrant maximum over the life cycle. Ranked against all ${n} cyclones.`,
    rebuilding: "Data being rebuilt",
    noLec:
      "Energetics (Lorenz Energy Cycle) are hidden while they are recomputed with a corrected formula.",
    noPhases: "CycloPhaser gave no life-cycle phases for this cyclone.",
    noWindCps:
      "Wind and phase-space (CPS) data exist only for cyclones of the previous catalogue; this cyclone is new to the monitor.",
    phases: "Lifecycle phases",
    vorticitySeries: "Central Vorticity Time Series",
    loading: "Loading timesteps…",
    cps: "🌀 Cyclone Phase Space",
    hide: "▲ Hide",
    show: "▼ Show",
    cpsCaption: (n: string, orig: string | null) => (
      <>
        {n} timesteps with phase-space parameters
        {orig && (
          <>
            {" · "}
            <span className="font-medium">{orig}</span> computed at the native 3-hourly step
          </>
        )}
        . Hart (2003) framework; thresholds after de Souza et al. (2026). See the About page for the
        classification protocol and its caveats.
      </>
    ),
    lecCharts: "📊 Lorenz Energy Cycle Charts",
    lecSeries: "Time Series",
    lecBox: "Energy Box Diagram",
    lecCaption:
      "LEC data from De Souza et al. (2025). Original 3-hourly resolution interpolated to 1-hourly. See About page for methodology.",
  },

  steps: {
    count: (n: string) => `${n} timesteps`,
    withLec: "with LEC",
    prev: "Previous timestep",
    next: "Next timestep",
    slider: "Timestep slider",
    phaseMissing: "Phase not computed",
    backTip: "Exit timestep view and return to track overview",
    back: "← Track",
    lecAvailable: "LEC data available",
    hint: "Drag the slider or press › to select a timestep",
    lecOriginal: "LEC original (3-hourly)",
    lecInterpolated: "LEC interpolated",
  },

  wind: {
    names: { w10: "Wind 10 m", w100: "Wind 100 m" },
    shownAs: { circle: "Shown on the map as circles", square: "Shown on the map as squares" },
    desc: {
      max: (l: string) => `Absolute maximum ${l.toLowerCase()} speed per quadrant (ERA5, Lagrangian).`,
      p99: (l: string) => `99th-percentile ${l.toLowerCase()} speed per quadrant (ERA5, Lagrangian).`,
    },
    select: "Select a timestep to see wind data on the map and here.",
    noData: (l: string) => `No ${l.toLowerCase()} data for this timestep.`,
    noMetric: (m: string) => `No ${m} data at this timestep.`,
    dist: "dist",
    largestIn: (q: ReactNode, max: string, l: string) => (
      <>
        ★ Largest value in {q} quadrant. &ensp;Scale max: {max} m s⁻¹ (dataset-wide, {l.toLowerCase()}).
      </>
    ),
    metric: { max: "Max wind", p99: "P99 wind" },
    metricLong: { max: "Maximum", p99: "99th percentile" },
    centre: "Cyclone centre",
    quadrant: (q: string) => `${q} quadrant`,
    globalMax: "★ global max",
    speed: "Wind speed",
    toCentre: "Distance to centre",
    scaleMax: (v: string) => `Scale maximum: ${v} m s⁻¹ (all cyclones).`,
  },

  detail: {
    title: "Timestep detail",
    datetime: "Date / time",
    position: "Position",
    phase: "Phase",
    vorticity: "Central relative vorticity",
    phaseSpace: "🌀 Phase Space",
    computed: "(computed)",
    interpolated: "(interpolated)",
    structure: "Structure",
    b: "B — thickness asym.",
    vtl: "VTL — lower thermal wind",
    vtu: "VTU — upper thermal wind",
    radius: "Radius",
    motion: "Motion direction",
    unavailable: "— not available at this timestep",
    largest: "Largest value",
    noData: "— no data",
    distance: "Distance",
    byQuadrant: "By quadrant",
    noWind: "No wind data available for this timestep.",
    lec: "Lorenz Energy Cycle",
    reservoirs: "Energy reservoirs (J m⁻²)",
    conversions: "Conversions (W m⁻²)",
    generation: "Generation (W m⁻²)",
    boundary: "Boundary fluxes (W m⁻²)",
    residuals: "Residuals (W m⁻²)",
    lecHint:
      "Select a timestep with a blue dot (solid = original, ring = interpolated) to see LEC diagnostics.",
  },

  /** Names of the Lorenz Energy Cycle terms and texts of its charts. */
  lec: {
    none: "No LEC energetics data available for this cyclone.",
    names: {
      Az: "Zonal APE", Ae: "Eddy APE", Kz: "Zonal KE", Ke: "Eddy KE",
      Gz: "Zonal APE gen.", Ge: "Eddy APE gen.",
      BAz: "Az boundary", BAe: "Ae boundary", BKz: "Kz boundary", BKe: "Ke boundary",
      RGz: "Zonal APE res.", RGe: "Eddy APE res.", RKz: "Zonal KE res.", RKe: "Eddy KE res.",
    },
    hour: (h: string) => `Hour ${h}`,
    na: "N/A",
    reservoirs: "Energy Reservoirs (×10⁵ J m⁻²)",
    conversions: "Energy Conversions & Generation (W m⁻²)",
    boundary: "Boundary Fluxes (W m⁻²)",
    residuals: "Residuals (W m⁻²)",
    allPhases: "All Phases",
    diagram: "Diagram",
    table: "Table",
    noTrack: "No LEC data for this track.",
    noPhase: (p: string) => `No LEC data for the "${p}" phase.`,
    lifecycleAverage: "Lifecycle average",
    phaseAverage: (p: string) => `${p} phase average`,
    timesteps: (orig: string, interp: string) => ({
      original: `${orig} original`,
      interpolated: `${interp} interp.`,
      after: "timesteps",
    }),
    arrows: "Arrows show positive flux direction",
    legendBaroclinic: "Baroclinic (Ca, Ce)",
    legendBarotropic: "Barotropic (Ck)",
    legendGeneration: "Generation (Cz, Gz, Ge)",
    legendBoundary: "Boundary (BA*, BK*)",
    units: "Reservoirs: ×10⁵ J m⁻² · Fluxes: W m⁻²",
    term: "Term",
    meaning: "Meaning",
    groups: {
      tendencies: "Energy Tendencies (×10⁵ J m⁻²)",
      conversions: "Conversions (W m⁻²)",
      boundary: "Boundary Fluxes (W m⁻²)",
      generation: "Generation (W m⁻²)",
      residuals: "Residuals (W m⁻²)",
    },
    desc: {
      Az: "Zonal APE tendency", Ae: "Eddy APE tendency", Kz: "Zonal KE tendency", Ke: "Eddy KE tendency",
      Cz: "∂Az/∂t → ∂Kz/∂t", Ca: "∂Az/∂t → ∂Ae/∂t (baroclinic)",
      Ce: "∂Ae/∂t → ∂Ke/∂t (baroclinic)", Ck: "∂Ke/∂t → ∂Kz/∂t (barotropic)",
      BAz: "Entering ∂Az/∂t from left", BAe: "Entering ∂Ae/∂t from left",
      BKz: "Entering ∂Kz/∂t from right", BKe: "Entering ∂Ke/∂t from right",
      Gz: "Entering ∂Az/∂t from top", Ge: "Entering ∂Ae/∂t from bottom",
      RGz: "Zonal APE generation residual", RGe: "Eddy APE generation residual",
      RKz: "Zonal KE dissipation residual", RKe: "Eddy KE dissipation residual",
    },
    columns: {
      all: "All", incipient: "Incip.", intensification: "Intens.", mature: "Mature", decay: "Decay", residual: "Resid.",
    },
    original: "original",
    originalTip: "Timesteps with original (3-hourly) LEC values",
    tableNote:
      "Positive values = flux in arrow direction (see Diagram). Negative = reverse direction. Blue = original 3-hourly timesteps used in averages.",
  },

  vorticity: {
    none: "No timestep data available.",
    series: "Central relative vorticity",
    hint: "Click on chart to select timestep · relative vorticity at 850 hPa, T42-filtered (×10⁻⁵ s⁻¹)",
  },

  hart: {
    none: "No Cyclone Phase Space data for this cyclone.",
    versus: "vs",
    vtlAxis: "V_T^L  (lower thermal wind)",
    computed: "● computed (3-hourly)",
    interpolated: "○ interpolated",
    genesis: "▲ genesis",
    lysis: "■ lysis",
    note: (
      <>
        Shaded bands are the classification thresholds. Positive V<sub>T</sub> = warm core.
        Persistence (≥ 36 h) decides the per-cyclone class, so a brief excursion into a band does not
        reclassify the system.
      </>
    ),
  },

  map: {
    satOnMap: "★ Satellite image on the map",
    satClick: "★ Satellite image · click to show",
    click: "Click to select",
    peak: (label: string) => `Peak ${label.toLowerCase()}`,
    intensity: "intensity",
    noData: "no data",
    track: (id: string) => `Track #${id}`,
    belowP10: "Below the 10th percentile, or no value",
    bands:
      "Bands: percentiles 10, 25, 50, 75, 90 and 95 of all cyclones. Gray: below p10 or no value.",
    collapse: "Collapse",
    expand: "Open",
  },

  sat: {
    title: "Satellite image",
    products: { ir: "Infrared", wv: "Water vapour", tc: "True colour" },
    sources: { goes16: "GOES-16 ABI (NOAA)", gridsat_b1: "GridSat-B1 (NOAA CDR)" } as Record<string, string>,
    sourcesShort: { goes16: "GOES-16, 2018–2020", gridsat_b1: "GridSat-B1, 1980–2017" } as Record<string, string>,
    hide: "Hide",
    show: "Show",
    hideTip: "Hide the image",
    showTip: "Show the image",
    tcOnly: "True colour exists only from 2018 on (GOES-16), at 12 UTC",
    notAvailable: "Not available for this cyclone",
    prev: "Previous image",
    next: "Next image",
    times: (n: string) => `${n} image times`,
    stars: (star: ReactNode) => (
      <>{star} on the track marks the times with an image. Click one, or use the arrows.</>
    ),
    pickPosition: "Choose a position of the case to see its image, or use the arrows.",
    nearest: (h: string, after: boolean) =>
      `Nearest image: ${h} h ${after ? "after" : "before"} the selected time (shown where the cyclone was then).`,
    notFound: "Image not found.",
    colours: "Colours",
    colourMap: "Satellite colour map",
    colourMaps: {
      ir: { catalogue: "Enhanced", grey: "Greyscale (cold = white, default)", turbo: "Turbo (cold = red)" },
      wv: { catalogue: "Water vapour colours", grey: "Greyscale (moist = white, default)", turbo: "Turbo (moist = red)" },
    } as Record<string, Record<string, string>>,
    cursorNoData: "Cursor: no data",
    cursor: (v: string) => `Cursor: ${v}`,
    point: "Point at the image to read the brightness temperature.",
    noData: "No data",
    opacity: "Opacity",
    opacityLabel: "Satellite image opacity",
    crop: "30° × 30° centred on the cyclone",
    zoom: "Zoom to image",
    noteTitle: "Satellite images",
    noteNone: "No satellite image for this cyclone (images start in 1980).",
    note: (n: string, src: string, star: ReactNode) => (
      <>
        {n} image times ({src}), at 00 and 12 UTC. They are the {star} on the track: click one to see
        the image on the map; the satellite box on the map changes the product.
      </>
    ),
  },

  ocean: {
    title: "Strong wind, waves and sea",
    intro: "Detailed wind, waves and sea temperature around this cyclone.",
    layers: {
      wind: { short: "Wind", label: "10 m wind, at 0.25°", value: "Speed", compared: "What is rare", note: "Mean wind, without gusts. More detailed than in the Surface layer (0.7°), so the values differ. ERA5 tends to underestimate peaks." },
      waves: { short: "Waves", label: "Significant wave height", value: "Height", compared: "What is rare", note: "Arrows: where the waves travel to. High waves may come from another system, far from here." },
      sst: { short: "Sea", label: "Sea surface temperature", value: "Temperature", compared: "Departure from normal", note: "Shows how the sea was, not that it caused the cyclone or was changed by it." },
    },
    daily: "(one value per day)",
    outsideRegion: "This track is outside the region of these fields.",
    from: (dir: string) => `from ${dir}`,
    period: (s: string) => `peak period ${s} s`,
    anomaly: (v: string) => `${v} °C from normal`,
    anomalyNote: "normal = mean of this time of year in 1991–2020",
    common: "common here",
    stronger: (p: number) => `above ${p}% of the times here`,
    rarest: (p: number) => `among the highest ${p}% at this place`,
    passage: "Passage",
    wholeLife: "Whole life of the cyclone",
    passages: {
      wind: {
        modes: { max: "strongest wind", hours: "hours of rare wind" },
        at: (max: string, h: string) => `up to ${max} m/s · ${h} h of rare wind`,
        hoursUnit: "hours among the strongest 5% of the year at the place, in steps of 6 h",
        note: "Only wind within 1000 km of the centre. Where two cyclones overlap, the nearest one counts.",
      },
      waves: {
        modes: { max: "highest waves", hours: "hours of rare waves" },
        at: (max: string, h: string) => `up to ${max} m · ${h} h of rare waves`,
        hoursUnit: "hours among the highest 5% of the year at the place, in steps of 6 h",
        note: "An approximation: only waves that are rare at the place and, by their direction and period, left from within 1000 km of the centre of the cyclone, up to 72 h before. Islands and coasts in the way are ignored, and waves of another system can be included.",
      },
    },
    limitsButton: "Limits",
    belowLimits: "below the limits",
    limits: {
      wind: ["Brazilian Navy warning, coastal areas", "Brazilian Navy warning, ocean areas", "limit to pass oil from platform to ship", "reference of this project, not from a norm"],
      waves: ["storm surf warning, if they reach the coast", "Brazilian Navy warning, coastal areas", "limit to pass oil from platform to ship", "Brazilian Navy warning, ocean areas"],
    },
    limitsNote: "Each limit is for one warning or operation. Being below them does not mean it is safe: ERA5 tends to underestimate peaks.",
    compareWith: "Compare with:",
    reference: { compared: "whole year", month: "this month" },
    rarityNote: {
      compared: "All the times from 1979 to 2020 at each place.",
      month: "Only the times of the same month, 1979 to 2020, at each place.",
    },
  },
  era5: {
    title: "ERA5 fields",
    grid: "0.7° · every 6 h",
    gridNotable: "0.25°",
    none: "This build has no ERA5 fields yet.",
    off: "Off",
    offTip: "No ERA5 field",
    layers: {
      surface: { short: "Surface", label: "Surface: pressure + 10 m wind", wind: "10 m wind speed", contour: "mean sea level pressure" },
      z500: { short: "500 hPa", label: "500 hPa: height + wind", wind: "500 hPa wind speed", contour: "500 hPa geopotential height" },
      jet250: { short: "250 hPa", label: "250 hPa: jet streams", wind: "250 hPa wind speed", contour: "" },
    },
    firstTime: "(first time of the track)",
    nearest: (h: string, after: boolean) =>
      `Nearest ERA5 time: ${h} h ${after ? "after" : "before"} the selected time.`,
    outside: "Outside the time range of the ERA5 fields.",
    failed: "Field not found.",
    lines: (what: string, every: string, thick: string | null) =>
      `Lines: ${what}, every ${every}${thick ? ` (thick: ${thick})` : ""}`,
    arrows: (v: string) => `Arrows: wind direction; one spacing long ≈ ${v} m s⁻¹.`,
    toggles: { shade: "Colours", contours: "Lines", arrows: "Arrows" },
    opacity: "Opacity",
    opacityLabel: "ERA5 colours opacity",
    cursor: (v: string) => `Cursor: ${v}`,
    point: "Point at the map to read the values.",
    windFrom: (v: string, dir: string) => `${v} m/s from ${dir}`,
    intro: "Pressure and wind around this cyclone, at the selected time.",
  },
};

/** Shape every language must fill. */
export type UiMessages = typeof ui;
