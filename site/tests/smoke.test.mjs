// Smoke test of the static export (IDEAS I-06).
//
// Serves site/out/ under a base path, the way Apache does on MASTER, and checks
// that the main pages, their scripts and styles, the logos, the Leaflet marker
// images and the data files the pages fetch all load. It does not check science:
// no counts are hard-coded, only that the data files exist and parse.
//
// Run after a static build:
//   STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build
//   BASE_PATH=/monitor npm run test:smoke
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");
const BASE = process.env.BASE_PATH ?? "/monitor";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".geojson": "application/geo+json",
  ".png": "image/png",
  ".txt": "text/plain",
  ".woff2": "font/woff2",
};

// Minimal static server: BASE/ maps to out/, folders serve index.html (as
// Apache does with trailingSlash), anything else is a 404.
function serve() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (!url.pathname.startsWith(`${BASE}/`)) {
      res.writeHead(404).end();
      return;
    }
    let file = path.join(OUT, decodeURIComponent(url.pathname.slice(BASE.length)));
    if (!file.startsWith(OUT)) {
      res.writeHead(403).end();
      return;
    }
    try {
      if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
      const body = await readFile(file);
      res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
}

let server;
let origin;

before(async () => {
  await stat(path.join(OUT, "index.html")).catch(() => {
    throw new Error(`No static build in ${OUT}. Run the static build first.`);
  });
  server = serve();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(() => server?.close());

async function get(p) {
  const res = await fetch(origin + p);
  return { status: res.status, type: res.headers.get("content-type"), body: await res.text() };
}

// Every script and stylesheet the page references must load.
async function assertAssetsLoad(html) {
  const refs = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  assert.ok(refs.length > 0, "page references no scripts or styles");
  for (const ref of new Set(refs)) {
    assert.ok(ref.startsWith(`${BASE}/`), `asset outside the base path: ${ref}`);
    const { status } = await get(ref);
    assert.equal(status, 200, `asset failed to load: ${ref}`);
  }
}

test("map page loads with its scripts and styles", async () => {
  const page = await get(`${BASE}/`);
  assert.equal(page.status, 200);
  assert.match(page.body, /South Atlantic Cyclone Monitor/);
  await assertAssetsLoad(page.body);
});

test("about page loads with logos at the top", async () => {
  const page = await get(`${BASE}/about/`);
  assert.equal(page.status, 200);
  assert.match(page.body, /Data and Methods/);
  const banner = page.body.indexOf('aria-label="Institutions"');
  assert.ok(banner > 0, "logo banner missing");
  assert.ok(banner < page.body.indexOf("Data and Methods"), "logos are not above the title");
  await assertAssetsLoad(page.body);
});

test("maps and statistics page and its files load", async () => {
  const page = await get(`${BASE}/analysis/`);
  assert.equal(page.status, 200);
  await assertAssetsLoad(page.body);
  const meta = await get(`${BASE}/analysis/meta.json`);
  assert.equal(JSON.parse(meta.body).format, "cm13-tracks/1");
  assert.equal((await get(`${BASE}/analysis/tracks.bin.gz`)).status, 200);
});

test("logos and Leaflet marker images are self-hosted", async () => {
  for (const p of [
    "/logos/master.png",
    "/logos/meteo-oceanografia.png",
    "/leaflet/marker-icon.png",
    "/leaflet/marker-icon-2x.png",
    "/leaflet/marker-shadow.png",
  ]) {
    const res = await get(BASE + p);
    assert.equal(res.status, 200, p);
    assert.equal(res.type, "image/png", p);
  }
});

test("no page loads scripts from a CDN", async () => {
  for (const p of [`${BASE}/`, `${BASE}/about/`, `${BASE}/analysis/`]) {
    const { body } = await get(p);
    assert.doesNotMatch(body, /cdnjs\.cloudflare\.com|unpkg\.com|jsdelivr\.net/, p);
  }
});

test("data files fetched by the pages exist and parse", async () => {
  const summary = JSON.parse((await get(`${BASE}/data/summary.json`)).body);
  assert.ok(summary.total_tracks > 0, "summary has no tracks");
  assert.ok(Array.isArray(summary.years) && summary.years.length > 0, "summary has no years");

  const year = summary.years[0];
  for (const p of [
    `/data/details/${year}.json`,
    "/data/sources.json",
    "/data/basins.geojson",
    "/data/basin_intersections.json",
  ]) {
    const res = await get(BASE + p);
    assert.equal(res.status, 200, p);
    assert.doesNotThrow(() => JSON.parse(res.body), p);
  }

  // Catalogue data (CM-04): the small first download must exist and be the
  // South America part of summary.json.
  if (summary.origin_filters?.south_america) {
    const res = await get(`${BASE}/data/summary_south_america.json`);
    assert.equal(res.status, 200, "summary_south_america.json missing");
    const subset = JSON.parse(res.body);
    const expected = summary.tracks.filter((t) => t.genesis_on_continent).length;
    assert.equal(subset.tracks.length, expected, "subset size differs from summary.json");
    assert.ok(subset.tracks.every((t) => t.genesis_on_continent), "subset has other cyclones");
  }
});

// Satellite values (CM-10): when the build has them, the first listed crop must
// inflate to width × height bytes, and the coastlines the viewer draws must load.
test("satellite value crops inflate to the encoded size", async () => {
  const { gunzipSync } = await import("node:zlib");
  const legendRes = await get(`${BASE}/data/satellite/legend.json`);
  if (legendRes.status !== 200) return; // build without satellite data
  const legend = JSON.parse(legendRes.body);
  if (!legend.encoding) return; // CM-05 build: images only
  const coast = await get(`${BASE}/geo/coastlines_50m.json`);
  assert.equal(coast.status, 200, "coastlines missing");
  assert.ok(JSON.parse(coast.body).rings.length > 0, "coastlines empty");
  const summary = JSON.parse((await get(`${BASE}/data/summary.json`)).body);
  for (const year of summary.years) {
    const res = await get(`${BASE}/data/satellite/index/${year}.json`);
    if (res.status !== 200) continue;
    for (const [id, entries] of Object.entries(JSON.parse(res.body).tracks)) {
      const e = entries.find((x) => x.v && x.v.length);
      if (!e) continue;
      const p = e.v[0];
      const stamp = e.t.slice(0, 13).replace(/[-T]/g, "");
      const url = `${BASE}/data/satellite_values/${p}/${e.t.slice(0, 4)}/${id}_${stamp}.u8.gz`;
      const raw = await fetch(origin + url);
      assert.equal(raw.status, 200, url);
      const bytes = gunzipSync(Buffer.from(await raw.arrayBuffer()));
      const enc = legend.encoding[p];
      assert.equal(bytes.length, enc.width * enc.height, url);
      return;
    }
  }
});

// Gallery of notable cyclones (CM-12): the file exists, every case cites a source and
// has a text in both languages.
test("gallery of notable cyclones is complete", async () => {
  const res = await get(`${BASE}/notable/cases.json`);
  assert.equal(res.status, 200);
  const { sources, cases } = JSON.parse(res.body);
  assert.ok(cases.length > 0);
  const { readFileSync } = await import("node:fs");
  for (const c of cases) {
    assert.ok(sources[c.source], `${c.id}: no source`);
    assert.ok(c.points.length > 1, `${c.id}: no positions`);
    for (const lang of ["en", "pt"]) {
      const texts = readFileSync(new URL(`../src/i18n/${lang}/cases.tsx`, import.meta.url), "utf8");
      assert.ok(texts.includes(`\n    ${c.id}: {`), `${c.id}: no text in ${lang}`);
    }
  }
});

// Phase space of the gallery (CM-07): times in order, inside the published period, and
// kept apart from the published classes.
test("phase space of the gallery matches its cases", async () => {
  const { cases } = JSON.parse((await get(`${BASE}/notable/cases.json`)).body);
  const cps = JSON.parse((await get(`${BASE}/notable/cps.json`)).body);
  for (const c of cases) {
    const times = cps[c.id]?.map((p) => p.t) ?? [];
    assert.ok(times.length > 0, `${c.id}: no phase space`);
    assert.deepEqual(times, [...new Set(times)].sort(), `${c.id}: times out of order`);
    assert.ok(times[0] >= c.points[0].t && times.at(-1) <= c.points.at(-1).t, `${c.id}: outside the period`);
  }
});

// Images and fields of the gallery: every file the indexes announce exists, at a
// published time of the case.
test("satellite images and ERA5 fields of the gallery exist", async () => {
  const json = async (p) => JSON.parse((await get(`${BASE}/notable/${p}`)).body);
  const { cases } = await json("cases.json");
  const { tracks } = await json("satellite/index.json");
  const era5 = await json("era5/meta.json");
  const stamp = (t) => t.slice(0, 13).replace(/[-T]/g, "");
  const files = [];
  for (const c of cases) {
    assert.ok(tracks[c.id]?.length, `${c.id}: no satellite image`);
    for (const e of tracks[c.id]) {
      assert.ok(c.points.some((p) => p.t === e.t), `${c.id} ${e.t}: not a published time`);
      for (const p of e.p) files.push(`satellite/${p}/${c.id}_${stamp(e.t)}.${p === "tc" ? "webp" : "u8.gz"}`);
    }
  }
  for (const t of era5.times) {
    for (const f of Object.keys(era5.fields)) files.push(`era5/${f}/${t.slice(0, 4)}/${stamp(t)}.i16.gz`);
  }
  for (const f of files) assert.equal((await get(`${BASE}/notable/${f}`)).status, 200, f);
});

// Explosive cyclones (CM-08): the file parses and, with catalogue data, every explosive
// cyclone exists and its 24 h are inside its life (a wrong catalogue version fails here).
test("explosive cyclones belong to the catalogue of the build", async () => {
  const res = await get(`${BASE}/explosive/explosive.json`);
  assert.equal(res.status, 200);
  const { explosive, window_hours } = JSON.parse(res.body);
  const entries = Object.entries(explosive);
  assert.ok(entries.length > 0);
  for (const [id, [rate]] of entries) assert.ok(rate >= 1, `${id}: rate below the threshold`);
  const summary = JSON.parse((await get(`${BASE}/data/summary.json`)).body);
  if (!summary.origin_filters) return; // previous catalogue: the site does not use the file
  const byId = new Map(summary.tracks.map((t) => [String(t.id), t]));
  for (const [id, [, start]] of entries) {
    const t = byId.get(id);
    assert.ok(t, `${id}: not in the catalogue`);
    const from = Date.parse(`${start}:00:00Z`);
    assert.ok(from >= Date.parse(`${t.start}Z`), `${id}: window before genesis`);
    assert.ok(from + window_hours * 3600000 <= Date.parse(`${t.end}Z`), `${id}: window after lysis`);
  }
});
