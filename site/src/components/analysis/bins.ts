import type { Formatters } from "@/i18n";
import type { Bin } from "@/lib/analysis";
import type { Bar } from "./Bars";

/** Ranges of each histogram; the last one is open-ended. */
export const BINS = {
  /** Days. */
  duration: { start: 0, width: 1, bins: 15, decimals: 0, every: 2 },
  distance: { start: 0, width: 1000, bins: 15, decimals: 0, every: 3 },
  speed: { start: 0, width: 10, bins: 13, decimals: 0, every: 2 },
  vor: { start: 1, width: 1, bins: 14, decimals: 0, every: 2 },
  wind: { start: 2.5, width: 2.5, bins: 14, decimals: 1, every: 2 },
} as const;

/** Bars of a histogram, labelled with the start of each range. */
export function binBars(bins: Bin[], decimals: number, f: Formatters, orMore: (v: string) => string): Bar[] {
  const n = (v: number) => (decimals ? f.num(v, decimals) : f.int(v));
  return bins.map((b) => ({
    label: n(b.from),
    name: b.to === null ? orMore(n(b.from)) : `${n(b.from)} – ${n(b.to)}`,
    value: b.n,
  }));
}

/** Index of the bar that holds v. */
export const binOf = (v: number, b: { start: number; width: number; bins: number }) =>
  Math.min(b.bins - 1, Math.max(0, Math.floor((v - b.start) / b.width)));
