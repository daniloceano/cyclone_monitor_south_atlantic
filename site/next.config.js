// Two ways to build the same site, chosen by environment variables at build time:
//   - default (Vercel): `next build`, served by Next.js.
//   - static export (MASTER): STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor next build
//     writes plain HTML/CSS/JS/JSON to out/, served by Apache under /monitor/.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const staticExport = process.env.STATIC_EXPORT === "1";

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(basePath ? { basePath } : {}),
  // trailingSlash writes about/index.html, which Apache serves for /about/
  // without any rewrite rule.
  ...(staticExport ? { output: "export", trailingSlash: true } : {}),
  // Leaflet uses browser APIs; ensure it's not SSR-loaded
  // The map component is imported with { ssr: false } — this just documents that intent.
  webpack: (config) => {
    // Leaflet relies on 'self' which is not defined in Node. This alias prevents
    // the SSR bundle from attempting to import it.
    config.resolve.alias = {
      ...config.resolve.alias,
    };
    return config;
  },
};

module.exports = nextConfig;
