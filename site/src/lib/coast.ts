/** Natural Earth coastlines over the fields: opaque colours hide the ones of the base map. */

/** Line colour over the ERA5 colours. */
export const COAST_DARK = "rgba(30, 41, 59, 0.9)";

/**
 * Adds to the current path the coast inside a box, shifted by ±360° when the box crosses
 * ±180°. `rings` are flat lists lon, lat, lon, lat… (dataLoader, loadCoastlines).
 */
export function coastPath(
  ctx: CanvasRenderingContext2D,
  rings: number[][],
  box: { west: number; east: number; south: number; north: number },
  px: (lat: number, lon: number) => [number, number]
) {
  for (const ring of rings) {
    let lo0 = Infinity, lo1 = -Infinity, la0 = Infinity, la1 = -Infinity;
    for (let i = 0; i < ring.length; i += 2) {
      lo0 = Math.min(lo0, ring[i]);
      lo1 = Math.max(lo1, ring[i]);
      la0 = Math.min(la0, ring[i + 1]);
      la1 = Math.max(la1, ring[i + 1]);
    }
    if (la1 < box.south || la0 > box.north) continue;
    for (const shift of [-360, 0, 360]) {
      if (lo1 + shift < box.west || lo0 + shift > box.east) continue;
      for (let i = 0; i < ring.length; i += 2) {
        const [x, y] = px(ring[i + 1], ring[i] + shift);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
  }
}

/** Coast drawn as thin dark lines; nothing while the file has not arrived. */
export function drawCoast(
  ctx: CanvasRenderingContext2D,
  rings: number[][] | null,
  box: { west: number; east: number; south: number; north: number },
  px: (lat: number, lon: number) => [number, number]
) {
  if (!rings) return;
  ctx.strokeStyle = COAST_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  coastPath(ctx, rings, box, px);
  ctx.stroke();
}
