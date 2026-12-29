"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
} from "recharts";
import { Timestep, PHASE_COLORS } from "@/types/cyclone";
import { useI18n } from "@/i18n";

interface VorticityTimeSeriesProps {
  timesteps: Timestep[];
  /** Currently selected timestep (for highlighting) */
  selectedTimestep?: Timestep | null;
  /** Callback when clicking on the chart to select a timestep */
  onTimestepSelect?: (ts: Timestep) => void;
  /** What is drawn: central vorticity, or the highest 10 m wind within 6° of the centre. */
  variable?: "vor42" | "wind10";
}

interface ChartDataPoint {
  idx: number;
  hour: number;
  date: string;
  dateLabel: string;
  value: number | null;
  phase?: string;
}

/**
 * Time series of the open cyclone: central vorticity, or its 10 m wind.
 *
 * Displays the variable over the cyclone's lifecycle with
 * colored background regions indicating lifecycle phases (following the
 * CycloPhaser convention from de Souza et al., IJC 2024).
 *
 * Phase colors:
 *   - Incipient: light blue (#b1cff2)
 *   - Intensification: light orange (#fad99b)
 *   - Mature: light red (#ea9393)
 *   - Decay: light green-gray (#ccd3bf)
 *   - Dissipation: gray (#9e9e9e)
 *
 * Variable:
 *   Central relative vorticity — relative vorticity at 850 hPa, spectrally
 *   filtered to T42 and stored as a magnitude (×10⁻⁵ s⁻¹). The column is named
 *   vor42 internally; that name is not shown to the user.
 *   This is the central tracking vorticity from CycloPhaser/Hodges tracking.
 */
export default function VorticityTimeSeries({
  timesteps,
  selectedTimestep,
  onTimestepSelect,
  variable = "vor42",
}: VorticityTimeSeriesProps) {
  const { t, f } = useI18n();
  const wind = variable === "wind10";
  const colour = wind ? "#bd0026" : "#1e40af";
  if (!timesteps || timesteps.length === 0) {
    return (
      <div className="text-center text-gray-500 py-4 text-xs">
        {t.vorticity.none}
      </div>
    );
  }

  // Transform data for the chart
  // Note: vor42 is stored as absolute value (positive), but Southern Hemisphere
  // cyclones have negative vorticity. We multiply by -1 to show the physical value.
  const chartData: ChartDataPoint[] = timesteps.map((ts, idx) => ({
    idx,
    hour: idx, // Assuming hourly data
    date: ts.date,
    dateLabel: f.datetime(ts.date),
    // Negative for Southern Hemisphere
    value: wind ? (ts.wind10?.[0] ?? null) : -ts.vor42,
    phase: ts.phase,
  }));

  // Identify phase regions (contiguous segments of the same phase)
  const phaseRegions: { phase: string | undefined; start: number; end: number }[] = [];
  let currentPhase = chartData[0]?.phase;
  let regionStart = 0;
  
  for (let i = 1; i <= chartData.length; i++) {
    const phase = chartData[i]?.phase;
    if (phase !== currentPhase || i === chartData.length) {
      phaseRegions.push({
        phase: currentPhase,
        start: regionStart,
        end: i - 1,
      });
      if (i < chartData.length) {
        currentPhase = phase;
        regionStart = i;
      }
    }
  }

  // Find the index of the selected timestep
  const selectedIdx = selectedTimestep
    ? chartData.findIndex((d) => d.date === selectedTimestep.date)
    : -1;

  // Calculate Y-axis domain with padding
  const vorValues = chartData.flatMap((d) => (d.value === null ? [] : [d.value]));
  const minVor = Math.min(...vorValues);
  const maxVor = Math.max(...vorValues);
  const padding = (maxVor - minVor) * 0.1 || 0.1;
  const yMin = minVor - padding;
  const yMax = maxVor + padding;

  return (
    <div className="space-y-2">
      {/* Chart */}
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
            onClick={(state) => {
              // Recharts 3 passes the index of the point under the cursor.
              const idx = Number(state?.activeTooltipIndex ?? NaN);
              if (onTimestepSelect && timesteps[idx]) onTimestepSelect(timesteps[idx]);
            }}
          >
            {/* Phase background regions */}
            {phaseRegions.filter((r) => r.phase !== undefined).map((region, i) => (
              <ReferenceArea
                key={`phase-${i}`}
                x1={region.start}
                x2={region.end}
                y1={yMin}
                y2={yMax}
                fill={PHASE_COLORS[region.phase as string] ?? "#e5e7eb"}
                fillOpacity={0.4}
                strokeOpacity={0}
              />
            ))}

            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 12 }}
              tickFormatter={(h: number) => `${h}h`}
              interval="preserveStartEnd"
            />
            
            <YAxis
              tick={{ fontSize: 12 }}
              width={35}
              domain={[yMin, yMax]}
              tickFormatter={(v: number) => f.num(v, 1)}
            />
            
            <Tooltip
              contentStyle={{ fontSize: 12, padding: "8px" }}
              labelFormatter={(h) => {
                const idx = typeof h === "number" ? h : parseInt(String(h), 10) || 0;
                const d = chartData[idx];
                if (!d) return t.lec.hour(String(idx));
                return d.phase ? `${d.dateLabel} · ${t.phases[d.phase] ?? d.phase}` : d.dateLabel;
              }}
              formatter={(value) => [
                typeof value !== "number" ? "—" : wind ? `${f.num(value, 1)} m s⁻¹` : `${f.num(value, 3)} ×10⁻⁵ s⁻¹`,
                wind ? t.wind.name : "ζ",
              ]}
            />

            {/* Main vorticity line */}
            <Line
              type="monotone"
              dataKey="value"
              stroke={colour}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: colour, stroke: "#fff", strokeWidth: 2 }}
              name={wind ? t.wind.name : t.vorticity.series}
            />

            {/* Marker for selected timestep */}
            {selectedIdx >= 0 && (
              <ReferenceArea
                x1={selectedIdx}
                x2={selectedIdx}
                y1={yMin}
                y2={yMax}
                stroke="#1e3a8a"
                strokeWidth={2}
                strokeDasharray="4 2"
                fillOpacity={0}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-gray-600 px-1">
        {Object.entries(t.phases).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: PHASE_COLORS[key] }}
            />
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Info text */}
      <p className="text-[11px] text-gray-400 px-1">
        {wind ? t.wind.hint : t.vorticity.hint}
      </p>
    </div>
  );
}
