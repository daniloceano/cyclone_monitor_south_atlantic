"use client";

/**
 * The one window of the map's image layers: satellite and ERA5 (Danilo, 2026-12-29: one
 * window, at the left; "show" is a checkbox and every choice a dropdown).
 *
 * The window owns the frame and the ERA5 line (checkbox + field), because the pressure and
 * wind fields and the wind at 0.25°, waves and sea temperature are drawn by two components
 * but only one of them is on the map at a time. Each map layer puts its own options in its
 * section with <FieldsSection>, so its state stays in the layer.
 */

import { CSSProperties, ReactNode, createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useMap, useMapEvents } from "react-leaflet";
import { ERA5_LAYERS, Era5Store, FieldLayerId, loadEra5Meta } from "@/lib/era5";
import { OCEAN_LAYERS, OceanLayerId, offered } from "@/lib/ocean";
import { useI18n } from "@/i18n";
import MapControl, { ControlCard } from "./MapControl";

type SectionName = "satellite" | "era5" | "ocean";
type Slots = Partial<Record<SectionName, HTMLElement | null>>;
const SlotsContext = createContext<Slots>({});

/** Puts the options of a layer in its section; nothing while the window is closed. */
export function FieldsSection({ name, children }: { name: SectionName; children: ReactNode }) {
  const slot = useContext(SlotsContext)[name];
  return slot ? createPortal(children, slot) : null;
}

const isOcean = (id: FieldLayerId): id is OceanLayerId => OCEAN_LAYERS.some((l) => l.id === id);

/** Room of the zoom buttons above the window and of the scale below it (px). */
const OUTSIDE = 155;

export default function FieldsWindow({
  store = "main",
  ocean = false,
  layerId,
  onLayerChange,
  children,
}: {
  store?: Era5Store;
  /** Offer wind at 0.25°, waves and sea temperature, where the build has them. */
  ocean?: boolean;
  layerId: FieldLayerId | "off";
  onLayerChange: (l: FieldLayerId | "off") => void;
  /** The map layers. */
  children: ReactNode;
}) {
  const { t } = useI18n();
  const map = useMap();
  const [height, setHeight] = useState(map.getSize().y);
  useMapEvents({ resize: () => setHeight(map.getSize().y) });

  // Fields this build has; null while checking.
  const [available, setAvailable] = useState<FieldLayerId[] | null>(null);
  useEffect(() => {
    let alive = true;
    const has = (s: Era5Store) => loadEra5Meta(s).then((m) => m !== null);
    Promise.all([has(store), ...(ocean ? OCEAN_LAYERS.map((l) => loadEra5Meta(l.store).then((m) => offered(l, m))) : [])]).then(([era5, ...sea]) => {
      if (!alive) return;
      setAvailable([
        ...(era5 ? ERA5_LAYERS.map((l) => l.id) : []),
        ...OCEAN_LAYERS.filter((_, i) => sea[i]).map((l) => l.id),
      ]);
    });
    return () => {
      alive = false;
    };
  }, [store, ocean]);

  // The field shown last comes back when the box is checked again.
  const last = useRef<FieldLayerId>("surface");
  useEffect(() => {
    if (layerId !== "off") last.current = layerId;
  }, [layerId]);
  const on = layerId !== "off" && !!available?.includes(layerId);
  const chosen = on ? layerId : available?.includes(last.current) ? last.current : available?.[0];

  const [satellite, setSatellite] = useState<HTMLElement | null>(null);
  const [era5, setEra5] = useState<HTMLElement | null>(null);
  const [oceanSlot, setOceanSlot] = useState<HTMLElement | null>(null);

  return (
    <SlotsContext.Provider value={{ satellite, era5, ocean: oceanSlot }}>
      <MapControl position="topleft">
        <ControlCard title={t.fields.title} className="w-72" testId="fields-window">
          <div
            className="overflow-y-auto overscroll-contain -mr-1.5 pr-1.5"
            style={{ maxHeight: `calc(${Math.max(120, height - OUTSIDE)}px / var(--ui-zoom, 1))` } as CSSProperties}
          >
            <section ref={setSatellite} className="empty:hidden pb-2.5 mb-2.5 border-b border-slate-200" />
            <section>
              <LayerChoice
                name={t.fields.era5}
                testId="era5"
                shown={on}
                onShownChange={(v) => chosen && onLayerChange(v ? chosen : "off")}
                value={chosen}
                onValueChange={(id) => onLayerChange(id as FieldLayerId)}
                options={(available ?? []).map((id) => ({
                  id,
                  label: isOcean(id) ? t.ocean.layers[id].label : t.era5.layers[id].label,
                }))}
              />
              {available?.length === 0 && (
                <p className="text-[10px] text-slate-500 leading-snug">{t.era5.none}</p>
              )}
              <div ref={setEra5} />
              <div ref={setOceanSlot} />
            </section>
          </div>
        </ControlCard>
      </MapControl>
      {children}
    </SlotsContext.Provider>
  );
}

const SELECT =
  "min-w-0 flex-1 text-[11px] border border-slate-300 rounded px-1 py-1 bg-white text-slate-700 disabled:opacity-50";

/** First line of a section: the checkbox that shows the layer and the dropdown of what to show. */
export function LayerChoice({
  name,
  testId,
  shown,
  onShownChange,
  value,
  onValueChange,
  options,
}: {
  name: string;
  testId: string;
  shown: boolean;
  onShownChange: (v: boolean) => void;
  value: string | undefined;
  /** Choosing also shows the layer. */
  onValueChange: (id: string) => void;
  options: { id: string; label: string; disabled?: boolean }[];
}) {
  const { t } = useI18n();
  const none = options.length === 0;
  return (
    <div className="flex items-center gap-2">
      <label className="flex items-center gap-1.5 w-[4.75rem] flex-shrink-0 text-xs font-semibold">
        <input
          type="checkbox"
          checked={shown}
          disabled={none}
          onChange={(e) => onShownChange(e.target.checked)}
          className="accent-slate-700"
          title={t.fields.show(name)}
          data-testid={`${testId}-show`}
        />
        {name}
      </label>
      <select
        value={value ?? ""}
        disabled={none}
        onChange={(e) => onValueChange(e.target.value)}
        className={SELECT}
        aria-label={t.fields.choose(name)}
        data-testid={`${testId}-choice`}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** A labelled dropdown inside a section. */
export function OptionSelect({
  label,
  title,
  testId,
  value,
  onChange,
  options,
}: {
  label: string;
  title?: string;
  testId: string;
  value: string | undefined;
  onChange: (id: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <label className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-600">
      <span className="w-[4.75rem] flex-shrink-0">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={SELECT}
        aria-label={title ?? label}
        data-testid={testId}
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

const STEP = "text-sm leading-none px-2 py-1 rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-100";

/** Time of the layer on the map, with the previous and the next one that exist. */
export function TimeStepper({
  text,
  prev,
  next,
  prevTitle,
  nextTitle,
  testId,
}: {
  text: ReactNode;
  prev: (() => void) | null;
  next: (() => void) | null;
  prevTitle: string;
  nextTitle: string;
  testId: string;
}) {
  return (
    <div className="flex items-center gap-1 mt-1.5" data-testid={testId}>
      <button onClick={() => prev?.()} disabled={!prev} className={STEP} title={prevTitle} aria-label={prevTitle}>
        ‹
      </button>
      <div className="flex-1 text-center text-[11px] font-medium tabular-nums">{text}</div>
      <button onClick={() => next?.()} disabled={!next} className={STEP} title={nextTitle} aria-label={nextTitle}>
        ›
      </button>
    </div>
  );
}
