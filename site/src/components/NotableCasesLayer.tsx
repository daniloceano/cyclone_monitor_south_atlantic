"use client";

/**
 * Notable cyclones on the map (front CM-12).
 *
 * The published positions are circles coloured by the published structure (larger for
 * storms and hurricanes). The dashed line only joins them: there is no position between
 * two circles.
 */

import { CircleMarker, Pane, Polyline, Tooltip } from "react-leaflet";
import L from "leaflet";

import { useI18n } from "@/i18n";
import { CasePoint, NotableCase, classStyle } from "@/lib/notable";
import MapControl, { ControlCard } from "./MapControl";

export interface GalleryView {
  cases: NotableCase[];
  selected: NotableCase | null;
  /** Selected position of the open case, −1 when none. */
  index: number;
  onSelect: (c: NotableCase) => void;
  onPick: (i: number) => void;
}

const positionsOf = (c: NotableCase) => c.points.map((p): [number, number] => [p.lat, p.lon]);

/** What the map should fit: the open case, or all of them. */
export const galleryPath = (g: GalleryView): [number, number][] =>
  (g.selected ? [g.selected] : g.cases).flatMap(positionsOf);

/** Colour of the strongest class of a case, for its line in the overview. */
function lineColor(c: NotableCase): string {
  const strongest = [...c.points].sort((a, b) => classStyle(b.c).radius - classStyle(a.c).radius)[0];
  return classStyle(strongest.c).color;
}

export default function NotableCasesLayer({ cases, selected, index, onSelect, onPick }: GalleryView) {
  const t = useI18n().m.cases;
  return (
    <>
      <Pane name="cases" style={{ zIndex: 510 }}>
        {!selected &&
          cases.map((c) => {
            const click = {
              click: (e: L.LeafletMouseEvent) => {
                L.DomEvent.stopPropagation(e);
                onSelect(c);
              },
            };
            const color = lineColor(c);
            const start = c.points[0];
            return [
              <Polyline
                key={c.id}
                positions={positionsOf(c)}
                pathOptions={{ color, weight: 3, opacity: 0.75 }}
                eventHandlers={click}
              >
                <Tooltip sticky direction="top">
                  <CaseName c={c} />
                </Tooltip>
              </Polyline>,
              <CircleMarker
                key={`${c.id}-start`}
                center={[start.lat, start.lon]}
                radius={5}
                pathOptions={{ color: "#ffffff", weight: 1.5, fillColor: color, fillOpacity: 1 }}
                eventHandlers={click}
              >
                <Tooltip direction="top">
                  <CaseName c={c} />
                </Tooltip>
              </CircleMarker>,
            ];
          })}
        {/* White over a dark edge, to be seen over the satellite and over the base map. */}
        {selected &&
          [
            { color: "#334155", weight: 5, opacity: 0.7 },
            { color: "#ffffff", weight: 2.5, opacity: 0.95 },
          ].map((s) => (
            <Polyline
              key={`line-${selected.id}-${s.weight}`}
              positions={positionsOf(selected)}
              pathOptions={{ ...s, dashArray: "8 8", interactive: false }}
            />
          ))}
        {selected?.points.map((p, i) => {
          const s = classStyle(p.c);
          const on = i === index;
          return (
            <CircleMarker
              key={`${selected.id}-${i}-${on}`}
              center={[p.lat, p.lon]}
              radius={on ? s.radius + 4 : s.radius}
              pathOptions={{
                // The selected position is a ring, so the image under it stays visible.
                color: on ? s.color : "#ffffff",
                weight: on ? 4 : 1.5,
                fillColor: s.color,
                fillOpacity: on ? 0.05 : index >= 0 ? 0.55 : 0.95,
              }}
              eventHandlers={{
                click: (e) => {
                  L.DomEvent.stopPropagation(e);
                  onPick(i);
                },
              }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <PointLabel p={p} />
              </Tooltip>
            </CircleMarker>
          );
        })}
      </Pane>

      <MapControl position="bottomright">
        <ControlCard title={t.legend} className="w-56" testId="case-legend">
          <ul className="space-y-1 text-xs">
            {(["EX", "SS", "TS", "UN"] as const).map((c, i) => (
              <li key={c} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ background: classStyle(c).color }} />
                {[t.structures.cold, t.structures.hybrid, t.structures.warm, t.structures.none][i]}
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-[11px] text-slate-500 leading-snug">{t.legendNote}</p>
        </ControlCard>
      </MapControl>
    </>
  );
}

function PointLabel({ p }: { p: CasePoint }) {
  const { m, f } = useI18n();
  return (
    <div className="text-xs">
      <div className="font-semibold">{f.datetime(p.t)}</div>
      <div>
        {f.lat(p.lat, 1)}, {f.lon(p.lon, 1)}
      </div>
      <div style={{ color: classStyle(p.c).color }}>{m.cases.classes[p.c]}</div>
      <div>
        {p.wind} {m.cases.columns.wind}
        {p.p !== null && ` · ${p.p} hPa`}
      </div>
    </div>
  );
}

const CaseName = ({ c }: { c: NotableCase }) => (
  <span className="text-xs font-semibold">
    {c.name} ({c.year})
  </span>
);
