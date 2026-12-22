"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Timestep } from "@/types/cyclone";
import { useI18n } from "@/i18n";

interface LECTimeSeriesProps {
  timesteps: Timestep[];
  showReservoirs?: boolean;
  showConversions?: boolean;
  showBoundaries?: boolean;
  showResiduals?: boolean;
}

/**
 * LEC Time Series Chart
 *
 * Four optional panels:
 *   1. Energy Reservoirs: Az, Ae, Kz, Ke  (×10⁵ J m⁻²)
 *   2. Energy Conversions & Generation: Ca, Ce, Ck, Cz, Gz, Ge  (W m⁻²)
 *   3. Boundary Fluxes: BAz, BAe, BKz, BKe  (W m⁻²)
 *   4. Residuals: RGz, RGe, RKz, RKe  (W m⁻²)
 *
 * Colour palette (grouping: Zonal APE = #b1cff2, Eddy APE = #ccd3bf,
 *                            Zonal KE  = #fad99b, Eddy KE  = #ea9393,
 *                            Gz = #b566f3, Ge = #a66e5b)
 *
 * Data source: De Souza et al. (2025), Climate Dynamics.
 */
export default function LECTimeSeries({
  timesteps,
  showReservoirs = true,
  showConversions = true,
  showBoundaries = true,
  showResiduals = true,
}: LECTimeSeriesProps) {
  const { t, f } = useI18n();
  // Colour palette — grouped by energy reservoir affinity
  const C = {
    Az:  "#b1cff2",  // Zonal APE
    Ae:  "#ccd3bf",  // Eddy APE
    Kz:  "#fad99b",  // Zonal KE
    Ke:  "#ea9393",  // Eddy KE
    // Conversions share colours with source reservoir
    Cz:  "#b1cff2",  // Az→Kz
    Ca:  "#ccd3bf",  // Az→Ae
    Ck:  "#fad99b",  // Ke→Kz
    Ce:  "#ea9393",  // Ae→Ke
    // Boundaries share colours with their reservoir
    BAz: "#b1cff2",
    BAe: "#ccd3bf",
    BKz: "#fad99b",
    BKe: "#ea9393",
    // Generation
    Gz:  "#b566f3",
    Ge:  "#a66e5b",
    // Residuals
    RGz: "#7c3aed",  // Purple (APE generation residual)
    RGe: "#6d4c41",  // Brown (APE generation residual)
    RKz: "#0ea5e9",  // Sky blue (KE dissipation residual)
    RKe: "#f97316",  // Orange (KE dissipation residual)
  };

  const chartData = timesteps.map((ts, idx) => ({
    hour: idx,
    date: f.datetime(ts.date),
    // Reservoirs scaled to ×10⁵ J m⁻²
    Az:  ts.Az  != null ? ts.Az  / 1e5 : null,
    Ae:  ts.Ae  != null ? ts.Ae  / 1e5 : null,
    Kz:  ts.Kz  != null ? ts.Kz  / 1e5 : null,
    Ke:  ts.Ke  != null ? ts.Ke  / 1e5 : null,
    // Conversions (W m⁻²)
    Ca:  ts.Ca,
    Ce:  ts.Ce,
    Ck:  ts.Ck,
    Cz:  ts.Cz,
    // Generation (W m⁻²)
    Gz:  ts.Gz,
    Ge:  ts.Ge,
    // Boundary fluxes (W m⁻²)
    BAz: ts.BAz,
    BAe: ts.BAe,
    BKz: ts.BKz,
    BKe: ts.BKe,
    // Residuals (W m⁻²)
    RGz: ts.RGz,
    RGe: ts.RGe,
    RKz: ts.RKz,
    RKe: ts.RKe,
  }));

  const hasLECData = chartData.some((d) => d.Az != null || d.Ca != null);

  if (!hasLECData) {
    return (
      <div className="text-center text-gray-500 py-8 text-xs">
        {t.lec.none}
      </div>
    );
  }

  const commonXAxis = (
    <XAxis
      dataKey="hour"
      tick={{ fontSize: 12 }}
      tickFormatter={(h: number) => `${h}h`}
      interval="preserveStartEnd"
    />
  );

  const commonTooltip = (
    <Tooltip
      contentStyle={{ fontSize: 12 }}
      labelFormatter={(h) => t.lec.hour(String(h))}
      formatter={(value) =>
        typeof value === "number" ? f.num(value, 3) : t.lec.na
      }
    />
  );

  return (
    <div className="space-y-6">
      {/* ── 1. Energy Reservoirs ─────────────────────────────────────────── */}
      {showReservoirs && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            {t.lec.reservoirs}
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                {commonXAxis}
                <YAxis tick={{ fontSize: 12 }} width={40} />
                {commonTooltip}
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="Az" stroke={C.Az} strokeWidth={2} dot={false} name={`Az (${t.lec.names.Az})`} connectNulls />
                <Line type="monotone" dataKey="Ae" stroke={C.Ae} strokeWidth={2} dot={false} name={`Ae (${t.lec.names.Ae})`}  connectNulls />
                <Line type="monotone" dataKey="Kz" stroke={C.Kz} strokeWidth={2} dot={false} name={`Kz (${t.lec.names.Kz})`}  connectNulls />
                <Line type="monotone" dataKey="Ke" stroke={C.Ke} strokeWidth={2} dot={false} name={`Ke (${t.lec.names.Ke})`}   connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── 2. Energy Conversions & Generation ──────────────────────────── */}
      {showConversions && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            {t.lec.conversions}
          </h4>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                {commonXAxis}
                <YAxis tick={{ fontSize: 12 }} width={40} />
                <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
                {commonTooltip}
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="Ca" stroke={C.Ca} strokeWidth={2} dot={false} name="Ca (Az→Ae)"      connectNulls />
                <Line type="monotone" dataKey="Ce" stroke={C.Ce} strokeWidth={2} dot={false} name="Ce (Ae→Ke)"      connectNulls />
                <Line type="monotone" dataKey="Ck" stroke={C.Ck} strokeWidth={2} dot={false} name="Ck (Ke→Kz)"      connectNulls />
                <Line type="monotone" dataKey="Cz" stroke={C.Cz} strokeWidth={2} dot={false} name="Cz (Az→Kz)"      connectNulls strokeDasharray="5 3" />
                <Line type="monotone" dataKey="Gz" stroke={C.Gz} strokeWidth={2} dot={false} name={`Gz (${t.lec.names.Gz})`} connectNulls strokeDasharray="3 3" />
                <Line type="monotone" dataKey="Ge" stroke={C.Ge} strokeWidth={2} dot={false} name={`Ge (${t.lec.names.Ge})`}  connectNulls strokeDasharray="3 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── 3. Boundary Fluxes ───────────────────────────────────────────── */}
      {showBoundaries && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            {t.lec.boundary}
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                {commonXAxis}
                <YAxis tick={{ fontSize: 12 }} width={40} />
                <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
                {commonTooltip}
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="BAz" stroke={C.BAz} strokeWidth={2} dot={false} name={`BAz (${t.lec.names.BAz})`} connectNulls />
                <Line type="monotone" dataKey="BAe" stroke={C.BAe} strokeWidth={2} dot={false} name={`BAe (${t.lec.names.BAe})`} connectNulls />
                <Line type="monotone" dataKey="BKz" stroke={C.BKz} strokeWidth={2} dot={false} name={`BKz (${t.lec.names.BKz})`} connectNulls />
                <Line type="monotone" dataKey="BKe" stroke={C.BKe} strokeWidth={2} dot={false} name={`BKe (${t.lec.names.BKe})`} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── 4. Residuals ─────────────────────────────────────────────────── */}
      {showResiduals && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            {t.lec.residuals}
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                {commonXAxis}
                <YAxis tick={{ fontSize: 12 }} width={40} />
                <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
                {commonTooltip}
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="RGz" stroke={C.RGz} strokeWidth={2} dot={false} name={`RGz (${t.lec.names.RGz})`} connectNulls />
                <Line type="monotone" dataKey="RGe" stroke={C.RGe} strokeWidth={2} dot={false} name={`RGe (${t.lec.names.RGe})`} connectNulls />
                <Line type="monotone" dataKey="RKz" stroke={C.RKz} strokeWidth={2} dot={false} name={`RKz (${t.lec.names.RKz})`} connectNulls />
                <Line type="monotone" dataKey="RKe" stroke={C.RKe} strokeWidth={2} dot={false} name={`RKe (${t.lec.names.RKe})`} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
