/**
 * Gallery of notable cyclones: interface texts and the short text of each case.
 *
 * Case texts are our own words. They state what the published table shows or what a cited
 * study concludes, keep the source's classification and say where sources disagree.
 * Content reviewed by Danilo before publication (front CM-12).
 */
export const cases = {
  tabCatalogue: "All cyclones",
  tabGallery: "Notable cases",
  title: "Notable cases",
  intro:
    "Named cyclones of the South Atlantic, with the positions published by the Brazilian Navy and by studies.",
  separate:
    "This is a separate set: these cases are not linked to the numbered cyclones of the catalogue.",
  loading: "Loading the cases…",
  failed: "The cases could not be loaded.",
  back: "← All cases",
  period: "Published period",
  positions: (n: string) => `${n} published positions`,
  maxWind: "Highest wind",
  minPressure: "Lowest pressure",
  noPressure: "not given",
  knots: (kt: string, kmh: string) => `${kt} kt (${kmh} km/h)`,
  debate: "What is discussed",
  studies: "Studies",
  source: "Source of the positions",
  /** Names of the sources in this language; missing keys show as in the registry. */
  sourceNames: {} as Record<string, string>,
  locator: (l: string) => l,
  openSource: "Open the document",
  licence: "Conditions of use",
  windowNavy:
    "The table covers only the period in which the Navy classified the system, not its whole life. Most positions are rounded to 1 degree, every 12 hours.",
  windowOther: "Positions every 6 hours, as published.",
  layers:
    "The Satellite and ERA5 window on the map shows satellite images and ERA5 fields at the published times, centred on the published positions. Here ERA5 has a 0.25° grid. In most cases its pressure is within a few hPa of the published one, but it does not resolve small, intense systems well: for Catarina it shows about 1007 hPa against the 972 hPa published. Its wind is also usually weaker than the published one.",
  find: "See the catalogue cyclones of these dates and area",
  findNote:
    "Lists cyclones active in these dates that passed within 500 km. Being close does not prove it is the same system.",
  afterCatalogue: (end: string) =>
    `This case is later than the catalogue, which ends on ${end}, so it has no cyclone there.`,
  table: "Published values and CPS",
  columns: { time: "Time (UTC)", cls: "Published class", cps: "CPS class", wind: "kt", pressure: "hPa" },
  cps: {
    /** Short form of "not classified", for the table. */
    none: "no class",
    title: "Computed thermal structure (CPS)",
    lead: "The Cyclone Phase Space (CPS) uses ERA5 to measure if the core of the cyclone is warm or cold. It is our own calculation, separate from the published class. The two may disagree, and neither corrects the other.",
    column: "The CPS class is computed by us from ERA5; a dash means it could not be computed.",
    failed: "The CPS could not be loaded.",
    method:
      "Method of Hart (2003), with the thresholds of de Souza et al. (2026): a 500 km circle around the position, computed every 3 hours, with a mean of 3 times. Between two published positions, the position is interpolated along a straight line. ERA5 does not resolve small systems well, and a smaller circle may give another class.",
    labels: {
      filled: "● published position",
      open: "○ interpolated position",
      first: "▲ start",
      last: "■ end",
      tipFilled: "published position",
      tipOpen: "interpolated position",
      note: (
        <>
          Shaded bands are the thresholds. Positive V<sub>T</sub> = warm core. Each point has the class of
          that moment; we give the cyclone no single type.
        </>
      ),
    },
  },
  legend: "Published classification",
  legendNote: "Larger circles: storm or hurricane. Dashed line: joins the published positions only.",
  original: (o: string) => `In the source: ${o}`,
  structures: { cold: "Extratropical", hybrid: "Subtropical or hybrid", warm: "Tropical", none: "Not classified" },
  classes: {
    EX: "Extratropical",
    HY: "Hybrid",
    SD: "Subtropical depression",
    SS: "Subtropical storm",
    TD: "Tropical depression",
    TS: "Tropical storm",
    H1: "Hurricane, category 1",
    H2: "Hurricane, category 2",
    UN: "Not classified",
  } as Record<string, string>,
  texts: {
    catarina: {
      text: "It began as an ordinary extratropical cyclone near the coast of southern Brazil, moved out to sea, slowed down and turned back towards the continent. On the way it became hybrid, then tropical, and reached hurricane strength. It hit the coast of Santa Catarina and Rio Grande do Sul on 28 March 2004.",
      debate:
        "The highest wind of the table is an estimate from satellite images made around the time it reached the coast; it is not a measurement on land. The state “Hy” (hybrid) of the table is shown as published.",
    },
    anita: {
      text: "It formed off southeastern Brazil, came close to the coast of Santa Catarina and Rio Grande do Sul, stayed there for about a day and then moved away to the southeast. It is studied as a cyclone that came near to becoming tropical but did not.",
      debate:
        "The track file gives no tropical or subtropical class. Dias Pinto et al. (2013) describe a subtropical cyclone that later became extratropical, without a completed tropical transition.",
    },
    arani: {
      text: "A subtropical storm that formed off the north coast of Rio de Janeiro and moved away from Brazil, towards the southeast, over the open ocean.",
      debate:
        "The IBTrACS archive has another track for this case, up to about 140 km from the Navy positions. The Navy table is shown here.",
    },
    bapo: {
      text: "It appeared off the coast of São Paulo and moved south, away from land, becoming a subtropical storm for about a day and a half.",
      debate: "",
    },
    cari: {
      text: "It formed over the ocean and moved west, towards the coast of Santa Catarina and Rio Grande do Sul, as a subtropical storm. It then turned and moved away to the southeast, weaker.",
      debate: "",
    },
    deni: {
      text: "A short case, with three published positions: it formed near the coast of Rio de Janeiro and moved south, already as a subtropical storm.",
      debate: "",
    },
    ecai: {
      text: "It was already a subtropical storm at the first published position, with the second-highest wind of this gallery, after Catarina. It weakened within a day while moving east.",
      debate: "",
    },
    guara: {
      text: "A subtropical storm that formed off Espírito Santo, moved slowly at first and then southeast, away from the coast.",
      debate: "",
    },
    iba: {
      text: "It formed off southern Bahia, much closer to the Equator than most cases here, and was classified as tropical from the first position. It moved slowly south, parallel to the coast.",
      debate:
        "Reboita et al. (2021) describe it as the first purely tropical cyclogenesis recorded over the western South Atlantic, and find a subtropical structure from 25 March at 18 UTC. The Navy table keeps the tropical class to the end.",
    },
    jaguar: {
      text: "It formed off the north coast of Rio de Janeiro and moved quickly to the southeast, as a subtropical storm for about a day.",
      debate: "",
    },
    kurumi: {
      text: "It formed over the ocean, off southeastern Brazil, and stayed in a small area, as a subtropical storm for about a day.",
      debate: "",
    },
    mani: {
      text: "It formed off Espírito Santo and northern Rio de Janeiro and moved little during two days, remaining near the coast as a subtropical storm.",
      debate: "",
    },
    oquira: {
      text: "It formed far from the coast and moved southwest, then turned to the southeast. It is the case with the southernmost positions of this gallery.",
      debate: "",
    },
    potira: {
      text: "It lasted more than five days, almost all of them in the same area off southeastern Brazil, as a weak and slow subtropical storm. A slow cyclone can keep wind and waves over the same area for days.",
      debate: "",
    },
    raoni: {
      text: "It was a strong system off Uruguay and southern Brazil that moved northeast, towards warmer waters, an unusual path for a cyclone in this region.",
      debate:
        "A NOAA satellite analysis treated it as tropical for a time. The Brazilian Navy kept it as subtropical, and that is what is shown here.",
    },
    uba: {
      text: "It became a subtropical storm over the ocean, stayed almost still for a day and then moved away to the south and southeast.",
      debate: "",
    },
    yakecan: {
      text: "It came from the open ocean towards the west, turned north off the coast of Uruguay and Rio Grande do Sul and then moved away to the east. It was a subtropical storm at every published position.",
      debate:
        "A change to tropical was forecast during the event and was not confirmed. The report's text already calls it extratropical on 19 May, while its table still says subtropical; the table is shown here.",
    },
    akara: {
      text: "It formed as a subtropical depression off southeastern Brazil, became tropical while moving south and reached tropical storm strength. At the end it went back to subtropical.",
      debate:
        "The moment of the change depends on the method. In the Navy table it is tropical from 18 February at 12 UTC; de Souza et al. (2026) see tropical characteristics already on 17 February.",
    },
    bigua: {
      text: "It was already a subtropical storm at the first published position, close to the coast of southern Rio Grande do Sul. It moved northeast, parallel to the coast, and then moved away to the east, weaker.",
      debate: "",
    },
  } as Record<string, { text: string; debate: string }>,
};
