"use client";

/**
 * Play of the life cycle (front CM-12): a bar under the map.
 *
 * It only moves the selected time; the map, the charts, the satellite image and the
 * ERA5 fields follow that time as they do for a click. The reader chooses where it
 * stops (front CM-16, lib/playback.ts): every 3 h, at the satellite images or at the
 * ERA5 fields.
 *
 * Downloads: a step waits until the layers on screen have drawn the current time (at most
 * MAX_WAIT_MS, so a missing file never blocks playback), so requests never pile up,
 * and playback asks for nothing that a click on the same time would not.
 */

import { useEffect, useMemo, useRef } from "react";
import { useI18n } from "@/i18n";
import { PACES, Pace, PaceStops, stopInterval } from "@/lib/playback";

/** Speeds offered, in hours of the cyclone's life per second. */
export const SPEEDS = [3, 6, 12] as const;
export type Speed = (typeof SPEEDS)[number];

const MAX_WAIT_MS = 4000;
const NEUTRAL = "#94a3b8";

export interface PlayerPoint {
  /** ISO time, UTC, stored without zone. */
  date: string;
  color?: string;
  /** Short text beside the time (phase or classification). */
  label?: string;
}

interface Props {
  points: PlayerPoint[];
  /** Selected point, −1 when none. */
  index: number;
  playing: boolean;
  speed: Speed;
  /** Times the play follows, and where each choice stops. */
  pace: Pace;
  stops: PaceStops;
  /** A map layer is still loading the current time. */
  busy: boolean;
  /** Text shown while no time is selected. */
  hint: string;
  onPlayingChange: (p: boolean) => void;
  onSpeedChange: (s: Speed) => void;
  onPaceChange: (p: Pace) => void;
  /** Step made by the playback. */
  onStep: (i: number) => void;
  /** Time chosen by hand on the slider. */
  onPick: (i: number) => void;
}

const ms = (iso: string) => Date.parse(iso.endsWith("Z") ? iso : `${iso}Z`);

export default function LifeCyclePlayer({
  points,
  index,
  playing,
  speed,
  pace,
  stops,
  busy,
  hint,
  onPlayingChange,
  onSpeedChange,
  onPaceChange,
  onStep,
  onPick,
}: Props) {
  const { t, f } = useI18n();
  const n = points.length;

  // A cyclone without images or fields is played along its track.
  const active: Pace = stops[pace].length > 0 ? pace : "track";
  const path = stops[active];
  const next = path.find((i) => i > index) ?? null;
  const first = path[0] ?? 0;
  const options = useMemo(() => {
    const dates = points.map((p) => p.date);
    return PACES.map((id) => ({ id, empty: stops[id].length === 0, hours: stopInterval(dates, stops[id]) }));
  }, [points, stops]);

  const busyRef = useRef(busy);
  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    if (!playing || n < 2) return;
    if (index < 0) {
      onStep(first);
      return;
    }
    if (next === null) {
      onPlayingChange(false);
      return;
    }
    const hours = (ms(points[next].date) - ms(points[index].date)) / 3.6e6;
    const delay = Math.min(2500, Math.max(200, (hours / speed) * 1000));
    const started = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (busyRef.current && Date.now() - started < MAX_WAIT_MS) timer = setTimeout(tick, 100);
      else onStep(next);
    };
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [playing, index, next, first, speed, points, n, onStep, onPlayingChange]);

  const gradient = useMemo(() => {
    if (n < 2) return NEUTRAL;
    return `linear-gradient(to right, ${points
      .map((p, i) => `${p.color ?? NEUTRAL} ${((i / (n - 1)) * 100).toFixed(1)}%`)
      .join(", ")})`;
  }, [points, n]);

  if (n < 2) return null;
  const current = index >= 0 ? points[index] : null;

  const toggle = () => {
    if (!playing && index >= 0 && next === null) onStep(first); // play again from the start
    onPlayingChange(!playing);
  };

  return (
    <div
      className="ui-scale flex-shrink-0 bg-white border-t border-gray-200 px-3 py-2 flex items-center gap-3"
      role="group"
      aria-label={t.player.title}
      data-testid="player"
    >
      <button
        onClick={toggle}
        className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition"
        title={playing ? t.player.pause : t.player.play}
        aria-label={playing ? t.player.pause : t.player.play}
        data-testid="player-toggle"
      >
        <svg viewBox="0 0 20 20" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M5 3h4v14H5zM11 3h4v14h-4z" /> : <path d="M6 3l11 7-11 7z" />}
        </svg>
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span data-testid="player-time">
            {current ? (
              <>
                <span className="font-semibold text-gray-900 tabular-nums">{f.datetime(current.date)}</span>
                {current.label && (
                  <span className="text-gray-600">
                    {" · "}
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full align-[-1px] mr-1 border border-gray-300"
                      style={{ background: current.color ?? NEUTRAL }}
                    />
                    {current.label}
                  </span>
                )}
                {playing && busy && <span className="text-gray-400"> · {t.player.waiting}</span>}
              </>
            ) : (
              <span className="text-gray-500">{hint}</span>
            )}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={n - 1}
          step={1}
          value={Math.max(0, index)}
          onChange={(e) => onPick(Number(e.target.value))}
          className="timestep-slider w-full cursor-pointer mt-1"
          style={
            { "--track-bg": gradient, "--thumb-color": current?.color ?? "#cbd5e1" } as React.CSSProperties
          }
          aria-label={t.player.slider}
        />
      </div>

      <div className="flex-shrink-0 flex flex-col md:flex-row items-stretch md:items-center gap-1 md:gap-3">
      <label className="flex items-center gap-1.5 text-xs text-gray-500" title={t.player.paceTip}>
        <span className="hidden lg:inline">{t.player.pace}</span>
        <select
          value={active}
          onChange={(e) => onPaceChange(e.target.value as Pace)}
          aria-label={t.player.pace}
          className="w-full rounded-md border border-gray-200 bg-white text-gray-900 px-1.5 py-1 text-xs"
          data-testid="player-pace"
        >
          {options.map(({ id, empty, hours }) => (
            <option key={id} value={id} disabled={empty}>
              {t.player.paces[id]}
              {empty ? ` (${t.player.paceNone})` : hours !== null ? ` (${hours} h)` : ""}
            </option>
          ))}
        </select>
      </label>
      <div
        className="flex-shrink-0 flex justify-center rounded-md border border-gray-200 bg-gray-50 p-0.5"
        role="group"
        aria-label={t.player.speed}
      >
        {SPEEDS.map((s, i) => (
          <button
            key={s}
            onClick={() => onSpeedChange(s)}
            aria-pressed={speed === s}
            title={`${[t.player.slow, t.player.normal, t.player.fast][i]}: ${t.player.speedValue(String(s))}`}
            className={`px-1.5 md:px-2 py-1 text-xs rounded transition ${
              speed === s ? "bg-white text-gray-900 shadow-sm font-medium" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            {["1×", "2×", "4×"][i]}
          </button>
        ))}
      </div>
      </div>
    </div>
  );
}
