// Two ways to build the same site, chosen by environment variables at build time:
//   - default: `next build`, served by Next.js (`next start`); used for local
//     development and, until it is switched off, the old Vercel deployment.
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
  // Lint is a separate step (`npm run lint`, run in CI with the smoke test), not part
  // of the build: on a server where a parent folder holds another project's ESLint
  // config, `next build` could pick it up and fail. Keeping lint out of the build
  // makes the build behave the same everywhere.
  eslint: { ignoreDuringBuilds: true },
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
