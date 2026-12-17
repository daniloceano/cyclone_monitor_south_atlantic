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
  assert.match(page.body, /Data &amp; Methodology/);
  const banner = page.body.indexOf('aria-label="Institutions"');
  assert.ok(banner > 0, "logo banner missing");
  assert.ok(banner < page.body.indexOf("Data &amp; Methodology"), "logos are not above the title");
  await assertAssetsLoad(page.body);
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
  for (const p of [`${BASE}/`, `${BASE}/about/`]) {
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
    "/data/wind/meta.json",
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
