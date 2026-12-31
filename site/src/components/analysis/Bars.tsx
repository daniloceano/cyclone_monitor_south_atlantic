"use client";

/**
 * Bar chart of the statistics page: one series, or two groups side by side, a label under the bars, the value on
 * hover or keyboard focus, an optional mark on the bar of one cyclone, and the numbers as a table.
 */

import { useId, useState } from "react";
import { useI18n } from "@/i18n";

export interface Bar {
  /** Short label under the bar. */
  label: string;
  /** Whole label for the tooltip and the table. */
  name: string;
  value: number;
}

export const BAR_COLOR = "#2f6f9f";
export const MARK_COLOR = "#c2410c";
/** Groups A and B, as in the comparison of two cyclones. */
export const GROUP_COLORS = ["#1d4ed8", "#c2410c"] as const;

export default function Bars({
  bars, other, format, unit, every = 1, height = 132, mark = null, edges = false, testId,
}: {
  bars: Bar[];
  /** Values of group B in the same bars; `bars` is then group A. */
  other?: number[];
  format: (v: number) => string;
  unit: string;
  /** Label one bar in every n. */
  every?: number;
  height?: number;
  /** Index of the bar where the chosen cyclone is. */
  mark?: number | null;
  /** Labels are the start of a range: written at the left edge of the bar. */
  edges?: boolean;
  testId?: string;
}) {
  const { m } = useI18n();
  const [over, setOver] = useState<number | null>(null);
  const id = useId();
  const max = Math.max(...bars.map((b) => b.value), ...(other ?? []), 0);
  const shown = over !== null ? bars[over] : null;
  return (
    <div data-testid={testId}>
      <div className="relative" onMouseLeave={() => setOver(null)}>
        <div className="h-4 text-[11px] leading-4 text-gray-600 tabular-nums" aria-live="polite" id={id}>
          {shown ? (
            <>
              {other && "A "}<span className="font-semibold text-gray-900">{format(shown.value)}</span>
              {other && <> · B <span className="font-semibold text-gray-900">{format(other[over!])}</span></>} {unit} · {shown.name}
            </>
          ) : max > 0 ? (
            <span className="text-gray-400">{format(max)} {unit}</span>
          ) : null}
        </div>
        <div className="flex items-end border-t border-dashed border-gray-200 border-b border-b-gray-300" style={{ height }}>
          {bars.map((b, i) => (
            <div
              key={b.name}
              className="relative flex-1 h-full flex items-end px-px min-w-0"
              onMouseEnter={() => setOver(i)}
              onClick={() => setOver(i)}
            >
              {[b.value, ...(other ? [other[i]] : [])].map((v, g) => (
                <div
                  key={g}
                  className={`flex-1 min-w-0 rounded-t-[3px] ${g ? "ml-px" : ""}`}
                  style={{
                    height: max > 0 ? `${(100 * v) / max}%` : 0,
                    minHeight: v > 0 ? 1 : 0,
                    background: other ? GROUP_COLORS[g] : mark === i ? MARK_COLOR : BAR_COLOR,
                    opacity: over === null || over === i ? 1 : 0.55,
                  }}
                />
              ))}
              {mark === i && (
                <span aria-hidden="true" className="absolute left-1/2 -translate-x-1/2 -top-0.5 text-[11px] leading-none" style={{ color: MARK_COLOR }}>
                  ▼
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="flex text-[11px] text-gray-500 leading-4 h-4">
          {bars.map((b, i) => (
            <div key={b.name} className="flex-1 min-w-0 relative">
              {i % every === 0 && <span className={`absolute -translate-x-1/2 whitespace-nowrap ${edges ? "left-0" : "left-1/2"}`}>{b.label}</span>}
            </div>
          ))}
        </div>
      </div>
      <details className="mt-1 text-[11px] text-gray-600">
        <summary className="cursor-pointer text-gray-500 hover:text-gray-700">{m.analysis.stats.numbers}</summary>
        <div className="max-h-48 overflow-y-auto custom-scrollbar mt-1">
          <table className="w-full tabular-nums">
            {other && <thead><tr><th /><th className="text-right font-medium">A</th><th className="text-right font-medium pl-3">B</th></tr></thead>}
            <tbody>
              {bars.map((b, i) => (
                <tr key={b.name} className="border-b border-gray-100">
                  <td className="py-0.5 pr-2">{b.name}</td>
                  <td className="py-0.5 text-right">{format(b.value)}</td>
                  {other && <td className="py-0.5 pl-3 text-right">{format(other[i])}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
