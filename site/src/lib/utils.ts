/**
 * Geometry helpers. Numbers, dates and coordinates shown to the reader are formatted by
 * the language formatters (`useI18n().f`, src/i18n), never here.
 */

/**
 * Make a longitude sequence continuous across the ±180° meridian, for drawing
 * only: each value is moved by a multiple of 360° so that no step between
 * consecutive points exceeds 180°. Leaflet then draws a track that crosses the
 * antimeridian as one short line instead of a stroke across the whole map. The
 * stored data keep their −180..180 longitudes; labels show those values.
 */
export function unwrapLons(lons: number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < lons.length; i++) {
    if (i === 0) {
      out.push(lons[0]);
      continue;
    }
    let v = lons[i];
    const prev = out[i - 1];
    while (v - prev > 180) v -= 360;
    while (v - prev < -180) v += 360;
    out.push(v);
  }
  return out;
}

/** GeoJSON-order [lon, lat] pairs → Leaflet [lat, lon], continuous across ±180°. */
export function toLeafletPath(coords: [number, number][]): [number, number][] {
  const lons = unwrapLons(coords.map(([lon]) => lon));
  return coords.map(([, lat], i) => [lat, lons[i]] as [number, number]);
}
