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
    max_wind10_6deg: { label: "Wind 10 m", short: "Wind 10 m" },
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
    menu: "Menu",
    hideMenu: "Hide the side menu",
    showMenu: "Show the side menu",
    resizeMenu: "Drag to make the menu wider or narrower (double click: default width)",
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
    sequence: "Phases of life",
    sequenceNote: "Which phases the cyclone went through, in order. Choose one or more.",
    modes: {
      title: "El Niño and SAM",
      note: "State of the climate in the month in which the cyclone was born. El Niño and La Niña: the RONI index of NOAA.",
      nino: "El Niño", nina: "La Niña", sam: "Southern Annular Mode (SAM)",
      samNote: "Positive: the westerly winds move towards Antarctica. Negative: they move north.",
      any: "Any strength", none: "Clear",
      months: (n: string) => `${n} months`,
      short: { e1: "Weak", e2: "Moderate", e3: "Strong", en: "Neither (neutral)", l1: "Weak", l2: "Moderate", l3: "Strong", sp: "Positive", s0: "Between", sm: "Negative" },
      long: {
        e1: "weak El Niño", e2: "moderate El Niño", e3: "strong El Niño", en: "neither El Niño nor La Niña",
        l1: "weak La Niña", l2: "moderate La Niña", l3: "strong La Niña", sp: "positive SAM", s0: "SAM between the phases", sm: "negative SAM",
      },
      compare: "Compare at once",
      pairs: { enso: "El Niño (A) and La Niña (B)", sam: "Positive SAM (A) and negative SAM (B)" },
    },
    basin: "Sedimentary Basin",
    filterBy: "Filter by:",
    basinMode: { center: "Cyclone center", wind_max: "Maximum wind", any: "Center or wind" },
    basinModeTip: {
      center: "Track center passes through basin",
      wind_max: "Maximum wind position passes through basin",
      any: "Either center or maximum wind passes through basin",
    },
    clearBasin: "Clear basin filter",
    basinInfo: {
      center: "Tracks whose cyclone centre passes through the basin",
      wind_max: "Tracks whose strongest 10 m wind, within about 670 km of the centre, was in the basin at some hour",
      any: "Tracks whose centre or strongest 10 m wind passes through the basin",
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
      `Wind: the strongest within about 670 km of the centre, at any hour. Ranked against all ${n} cyclones.`,
    rebuilding: "Data being rebuilt",
    noLec:
      "Energetics (Lorenz Energy Cycle) are hidden while they are recomputed with a corrected formula.",
    noPhases: "CycloPhaser gave no life-cycle phases for this cyclone.",
    noCps:
      "Phase-space (CPS) data exist only for cyclones of the previous catalogue; this cyclone is new to the monitor.",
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
    title: "Strongest wind around the cyclone, at 10 m",
    name: "Strongest wind, 10 m",
    place: "Where it was",
    distance: "Distance from the centre",
    hint: "Click on chart to select timestep · highest ERA5 wind within 6° (about 670 km) of the centre (m s⁻¹)",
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

  fields: {
    title: "Satellite and ERA5",
    satellite: "Satellite",
    era5: "ERA5",
    show: (what: string) => `Show on the map: ${what}`,
    choose: (what: string) => `${what}: what to show`,
  },
  sat: {
    products: { ir: "Infrared", wv: "Water vapour", tc: "True colour" },
    sources: { goes16: "GOES-16 ABI (NOAA)", gridsat_b1: "GridSat-B1 (NOAA CDR)" } as Record<string, string>,
    sourcesShort: { goes16: "GOES-16, 2018–2020", gridsat_b1: "GridSat-B1, 1980–2017" } as Record<string, string>,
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
      ir: { catalogue: "Colour (standard infrared table)", grey: "Greyscale (cold = white)", turbo: "Turbo (cold = red)" },
      wv: { catalogue: "Colour (standard water vapour table)", grey: "Greyscale (moist = white)", turbo: "Turbo (moist = red)" },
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
        the image on the map; the Satellite and ERA5 window on the map changes the product.
      </>
    ),
  },

  ocean: {
    show: "Show",
    layers: {
      wind: { label: "10 m wind, at 0.25°", note: "Mean wind, without gusts. More detailed than in the Surface layer (0.7°), so the values differ. ERA5 tends to underestimate peaks." },
      windx: { label: "Extremes of 10 m wind", note: "Mean wind, without gusts. ERA5 tends to underestimate peaks." },
      waves: { label: "Significant wave height", note: "Arrows: where the waves travel to. High waves may come from another system, far from here." },
      wavesx: { label: "Extremes of waves", note: "Arrows: where the waves travel to. High waves may come from another system, far from here." },
      period: { label: "Peak period of the waves", note: "Arrows: where the waves travel to. The waves seen here may come from another system, far from here." },
      energy: { label: "Energy flux of the waves", note: "Calculated from the height and period of ERA5, with the deep-water formula. Do not use the values near the coast." },
      sst: { label: "Sea surface temperature", note: "Shows how the sea was, not that it caused the cyclone or was changed by it." },
    },
    shows: { now: "At this time", max: "Highest value of the passage", hours: "Hours of the passage", anomaly: "Departure from normal" },
    definition: "Definition",
    defs: { year: "Rare at the place, in the year", month: "Rare at the place, in the month", limits: "Fixed limits" },
    level: "Count",
    percentile: (p: number) => `above p${p} (${100 - p}% of the time)`,
    beyond: {
      year: (v: string) => `above p${v} of the year`,
      month: (v: string) => `above p${v} of the month`,
      limits: (v: string) => `of ${v} or more`,
    },
    daily: "(one value per day)",
    outsideRegion: "This track is outside the region of these fields.",
    from: (dir: string) => `from ${dir}`,
    period: (s: string) => `peak period ${s} s`,
    height: (m: string) => `height ${m} m`,
    energyPeriod: (s: string) => `energy period ${s} s`,
    perCrest: "per metre of wave crest",
    shallow: "water too shallow for these waves: value not reliable",
    shallowHere: "shallow water: not reliable",
    edge: "The data of this field go only from 100° W to 40° E. Beyond that, the cyclone has no colours around it.",
    anomaly: (v: string) => `${v} °C from normal`,
    anomalyNote: "normal = mean of this time of year in 1991–2020",
    common: "common here",
    stronger: (p: number) => `above p${p} of this place`,
    rarest: (p: number) => `above p${100 - p}: the highest ${p}% at this place`,
    wholeLife: "Whole life of the cyclone",
    upTo: (v: string) => `up to ${v}`,
    hoursAt: (h: string, beyond: string) => `${h} h ${beyond}`,
    passages: {
      wind: {
        none: (beyond: string) => `No place had wind ${beyond} because of this cyclone.`,
        hoursUnit: (beyond: string) => `hours with wind ${beyond}, in steps of 6 h`,
        note: "Only wind within 1000 km of the centre. Where two cyclones overlap, the nearest one counts.",
      },
      waves: {
        none: (beyond: string) => `No waves ${beyond} were linked to this cyclone.`,
        hoursUnit: (beyond: string) => `hours with waves ${beyond}, in steps of 6 h`,
        note: "An approximation: only waves beyond the chosen definition that, by their direction and period, left from within 1000 km of the centre of the cyclone, up to 72 h before. Waves that would have crossed land do not count. Waves of another system can be included.",
      },
    },
    belowLimits: "below the limits",
    limits: {
      wind: ["Brazilian Navy warning, coastal areas", "Brazilian Navy warning, ocean areas", "limit to pass oil from platform to ship", "reference of this project, not from a norm"],
      waves: ["storm surf warning, if they reach the coast", "Brazilian Navy warning, coastal areas", "limit to pass oil from platform to ship", "Brazilian Navy warning, ocean areas"],
    },
    limitsNote: "Each limit is for one warning or operation. Being below them does not mean it is safe: ERA5 tends to underestimate peaks.",
    rarityNote: {
      year: "All the times from 1979 to 2020 at each place.",
      month: "Only the times of the same month, 1979 to 2020, at each place.",
    },
  },
  era5: {
    prev: "Previous ERA5 time",
    next: "Next ERA5 time",
    grid: "0.7° · every 6 h",
    gridNotable: "0.25°",
    none: "This build has no ERA5 fields yet.",
    layers: {
      surface: { label: "Surface: pressure and wind", wind: "10 m wind speed", contour: "mean sea level pressure" },
      z500: { label: "500 hPa: height + wind", wind: "500 hPa wind speed", contour: "500 hPa geopotential height" },
      jet250: { label: "250 hPa: jet streams", wind: "250 hPa wind speed", contour: "" },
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
  },
};

/** Shape every language must fill. */
export type UiMessages = typeof ui;
