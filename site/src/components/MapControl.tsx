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
      const div = L.DomUtil.create("div", "leaflet-control");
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
