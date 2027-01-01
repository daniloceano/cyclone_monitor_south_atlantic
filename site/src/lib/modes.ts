/**
 * Climate modes of the maps and statistics page (front CM-13): El Niño / La Niña (RONI) and the Southern
 * Annular Mode (SAM), month by month, from public/analysis/modes.json (scripts/build_climate_modes.py).
 * A cyclone belongs to the phase of the month in which it was born.
 *
 * How many cyclones per year: a phase fills more of some months of the calendar than of others (a strong El
 * Niño is mostly in summer), and some months have more cyclones. So each month of the calendar is averaged
 * over its own months in the phase, and the twelve (or the months of the filter) are then added. Without a
 * mode this is the number of cyclones divided by the number of years.
 */

export const ENSO_CODES = ["e1", "e2", "e3", "en", "l1", "l2", "l3"] as const;
export const SAM_CODES = ["sp", "s0", "sm"] as const;
export type ModeCode = (typeof ENSO_CODES)[number] | (typeof SAM_CODES)[number];
export const MODE_CODES: readonly string[] = [...ENSO_CODES, ...SAM_CODES];
export const EL_NINO: ModeCode[] = ["e1", "e2", "e3"];
export const LA_NINA: ModeCode[] = ["l1", "l2", "l3"];

export interface Modes {
  /** First and last year of the lists, which have one value per month. */
  first: number;
  last: number;
  enso: number[];
  samPhase: number[];
}

const ENSO_OF: Record<string, number> = { e1: 1, e2: 2, e3: 3, en: 0, l1: -1, l2: -2, l3: -3 };
const SAM_OF: Record<string, number> = { sp: 1, s0: 0, sm: -1 };

let cache: Promise<Modes | null> | null = null;
/** Null when the file is absent: the page then has no filter by climate mode. */
export function loadModes(): Promise<Modes | null> {
  cache ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/analysis/modes.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Modes>) : null))
    .catch(() => null);
  return cache;
}

/** Test of a month (1–12): any of the chosen phases of El Niño / La Niña, and any of those of SAM. */
export function inModes(modes: Modes, codes: readonly string[]): (year: number, month: number) => boolean {
  const enso = new Set(codes.filter((c) => c in ENSO_OF).map((c) => ENSO_OF[c]));
  const sam = new Set(codes.filter((c) => c in SAM_OF).map((c) => SAM_OF[c]));
  return (year, month) => {
    if (!enso.size && !sam.size) return true;
    const i = (year - modes.first) * 12 + month - 1;
    if (i < 0 || i >= modes.enso.length) return false;
    return (!enso.size || enso.has(modes.enso[i])) && (!sam.size || sam.has(modes.samPhase[i]));
  };
}

/** The time that a group of cyclones covers. */
export interface Exposure {
  /** Months of each month of the calendar (0 = January) that count. */
  perMonth: number[];
  /** Cyclones per year that one cyclone born in each month of the calendar stands for. */
  weight: number[];
  /** Months that count in each year. */
  perYear: Map<number, number>;
  /** Months that count, and how many stretches of months in a row they make. */
  months: number;
  stretches: number;
  /** Months of the calendar (1–12) that the filter asks for and the phase never had. */
  never: number[];
}

/** `years` and `asked` are the years and months of the filter, all of them when nothing is chosen. */
export function exposureOf(modes: Modes | null, codes: readonly string[], years: number[], asked: number[]): Exposure {
  const test = modes && codes.length ? inModes(modes, codes) : () => true;
  const wanted = asked.length ? asked : Array.from({ length: 12 }, (_, i) => i + 1);
  const perMonth = new Array<number>(12).fill(0);
  const perYear = new Map<number, number>();
  let months = 0, stretches = 0, last = -2;
  for (const y of [...years].sort((a, b) => a - b)) {
    let n = 0;
    for (let m = 1; m <= 12; m++) {
      if (!wanted.includes(m) || !test(y, m)) continue;
      perMonth[m - 1]++;
      n++;
      const i = y * 12 + m;
      if (i !== last + 1) stretches++;
      last = i;
    }
    perYear.set(y, n);
    months += n;
  }
  const never = wanted.filter((m) => !perMonth[m - 1]);
  const scale = wanted.length / Math.max(1, wanted.length - never.length);
  return { perMonth, weight: perMonth.map((n) => (n ? scale / n : 0)), perYear, months, stretches, never };
}
