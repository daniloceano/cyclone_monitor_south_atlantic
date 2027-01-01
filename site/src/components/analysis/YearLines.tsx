"use client";

/** Cyclones per year as a line, one for each group, with the numbers as a table. */

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useI18n } from "@/i18n";
import { BAR_COLOR, GROUP_COLORS, MARK_COLOR } from "./Bars";

export default function YearLines({
  years, series, unit, decimals = 0, mark = null,
}: {
  /** First to last year of all groups. */
  years: number[];
  /** Cyclones of each year, one list per group; null where the filter leaves the year out. */
  series: (number | null)[][];
  unit: string;
  decimals?: number;
  mark?: number | null;
}) {
  const { m, f } = useI18n();
  const a = m.analysis.stats;
  const data = years.map((year, i) => ({ year, a: series[0][i], b: series[1]?.[i] ?? null }));
  const two = series.length > 1;
  const show = (v: number | null | undefined) => (typeof v === "number" ? f.num(v, decimals) : "—");
  // A year alone between years left out has no line to be on: its point is drawn.
  const dot = years.length <= 12 || series.some((s) => s.some((v, i) => v !== null && (s[i - 1] ?? null) === null && (s[i + 1] ?? null) === null));
  return (
    <div data-testid="chart-years">
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 14, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="year" type="number" domain={["dataMin", "dataMax"]} tick={{ fontSize: 11 }} tickLine={false}
              ticks={years.filter((y) => y % (years.length > 24 ? 5 : years.length > 12 ? 2 : 1) === 0)} />
            <YAxis tick={{ fontSize: 11 }} width={38} domain={[0, "auto"]} allowDecimals={decimals > 0} axisLine={false} tickLine={false} tickFormatter={(v: number) => f.int(v)} />
            <Tooltip
              contentStyle={{ fontSize: 12, padding: 6 }}
              formatter={(v, name) => [`${show(v as number)} ${unit}`, two ? String(name) : ""]}
              separator={two ? ": " : ""}
            />
            {mark !== null && <ReferenceLine x={mark} stroke={MARK_COLOR} strokeWidth={2} strokeDasharray="4 3" />}
            {(["a", "b"] as const).slice(0, series.length).map((k, i) => (
              <Line key={k} dataKey={k} name={i ? "B" : "A"} stroke={two ? GROUP_COLORS[i] : BAR_COLOR} strokeWidth={2} dot={dot && { r: 3 }}
                activeDot={{ r: 5 }} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-1 text-[11px] text-gray-600">
        <summary className="cursor-pointer text-gray-500 hover:text-gray-700">{a.numbers}</summary>
        <div className="max-h-48 overflow-y-auto custom-scrollbar mt-1">
          <table className="w-full tabular-nums">
            {two && <thead><tr><th /><th className="text-right font-medium">A</th><th className="text-right font-medium pl-3">B</th></tr></thead>}
            <tbody>
              {data.map((d) => (
                <tr key={d.year} className="border-b border-gray-100">
                  <td className="py-0.5 pr-2">{d.year}</td>
                  <td className="py-0.5 text-right">{show(d.a)}</td>
                  {two && <td className="py-0.5 pl-3 text-right">{show(d.b)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
