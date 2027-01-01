"use client";

/**
 * Legend for a discrete (banded) colour scale.
 *
 * One swatch per band, with the band edges written under the joints, so the
 * legend shows exactly the colours drawn on the map. The unit sits next to the
 * title (Danilo, 2026-12-18, front CM-09).
 */

import { ReactNode } from "react";
import { ColourBand } from "@/lib/colors";
import { useI18n } from "@/i18n";
import Explain, { ExplainTopic } from "./Explain";

interface BandLegendProps {
  title: ReactNode;
  unit: string;
  bands: ColourBand[];
  /** Optional leading swatch for values below the first band (no edge label). */
  below?: { color: string; label: string };
  decimals: number;
  /** Small explanatory line under the scale. */
  caption?: ReactNode;
  /** Explanation for beginners, under the scale. */
  explain?: ExplainTopic;
  /** Swatch width in px. */
  swatch?: number;
}

export default function BandLegend({
  title,
  unit,
  bands,
  below,
  decimals,
  caption,
  explain,
  swatch = 30,
}: BandLegendProps) {
  const { f } = useI18n();
  const swatches = [
    ...(below ? [{ color: below.color, key: "below", tip: below.label }] : []),
    ...bands.map((b) => ({
      color: b.color,
      key: b.name,
      tip:
        b.lower === -Infinity
          ? `< ${f.num(b.upper!, decimals)} ${unit}`
          : b.upper === null
          ? `≥ ${f.num(b.lower, decimals)} ${unit}`
          : `${f.num(b.lower, decimals)} – ${f.num(b.upper, decimals)} ${unit}`,
    })),
  ];
  const offset = below ? 1 : 0;
  const width = swatches.length * swatch;

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-md px-3 pt-2 pb-2">
      <div className="text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5 whitespace-nowrap">
        {title}
        <span className="font-normal text-gray-500">({unit})</span>
      </div>
      <div className="px-2">
        <div className="flex" style={{ width }}>
          {swatches.map((s) => (
            <div
              key={s.key}
              title={s.tip}
              className="h-3 border-y border-gray-300 first:border-l first:rounded-l-sm last:border-r last:rounded-r-sm"
              style={{ width: swatch, backgroundColor: s.color }}
            />
          ))}
        </div>
        <div className="relative h-3.5 mt-0.5" style={{ width }}>
          {bands.map((b, i) => (
            <span
              key={b.name}
              className="absolute text-[11px] text-gray-600 leading-none -translate-x-1/2"
              style={{ left: (i + offset) * swatch }}
            >
              {Number.isFinite(b.lower) && f.num(b.lower, decimals)}
            </span>
          ))}
        </div>
      </div>
      {caption && <div className="hidden md:block text-[10px] text-gray-400 mt-1 leading-tight max-w-[230px]">{caption}</div>}
      {explain && <Explain topic={explain} className="mt-1 max-w-[230px]" />}
    </div>
  );
}
