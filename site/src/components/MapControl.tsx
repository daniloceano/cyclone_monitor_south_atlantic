"use client";

/**
 * Renders React children inside a real Leaflet control.
 *
 * Leaflet stacks the controls of one corner, so a legend added this way sits
 * ABOVE the attribution ("Leaflet | © OpenStreetMap contributors") instead of
 * covering it, as a free-floating absolutely positioned div did. The OSM tile
 * usage policy requires that attribution to stay visible.
 */

import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { useI18n } from "@/i18n";

export default function MapControl({
  position = "bottomright",
  children,
}: {
  position?: L.ControlPosition;
  children: ReactNode;
}) {
  const map = useMap();
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const control = new L.Control({ position });
    control.onAdd = () => {
      const div = L.DomUtil.create("div", "leaflet-control ui-scale");
      // Clicks and scrolls on the legend must not pan, zoom or clear the map.
      L.DomEvent.disableClickPropagation(div);
      L.DomEvent.disableScrollPropagation(div);
      return div;
    };
    control.addTo(map);
    setContainer(control.getContainer() ?? null);
    return () => {
      control.remove();
    };
  }, [map, position]);

  return container ? createPortal(children, container) : null;
}

/**
 * White card of a map control, with a title that opens and closes it. It starts
 * closed on phones, where an open card would cover the map.
 */
export function ControlCard({
  title,
  note,
  className,
  testId,
  children,
}: {
  title: string;
  note?: string;
  /** Width of the open card. */
  className: string;
  testId: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(() => window.innerWidth >= 768);
  return (
    <div
      className={`bg-white/95 rounded-lg shadow-md border border-slate-200 p-2.5 text-slate-700 ${
        open ? className : ""
      }`}
      data-testid={testId}
    >
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        title={open ? t.map.collapse : t.map.expand}
        className="w-full flex items-baseline justify-between gap-2 text-left"
      >
        <span className="text-xs font-semibold">{title}</span>
        <span className="text-[10px] text-slate-500">
          {open && note ? `${note} ` : ""}
          <span aria-hidden="true">{open ? "▲" : "▼"}</span>
        </span>
      </button>
      {open && <div className="mt-1.5">{children}</div>}
    </div>
  );
}
