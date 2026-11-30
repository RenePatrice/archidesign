import path from "node:path";
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // database drivers stay outside the bundle (PGlite ships WebAssembly + data files)
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  experimental: {
    authInterrupts: true,
    globalNotFound: true,
  },
  // back-office theme: Bootstrap Sass sources (explicit load path for pnpm's symlinked layout)
  sassOptions: {
    loadPaths: [path.join(process.cwd(), "node_modules", "bootstrap", "scss")],
    silenceDeprecations: ["import", "global-builtin", "color-functions", "legacy-js-api", "if-function"],
    quietDeps: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // uploaded media are served by our own route (/api/media/[id])
    localPatterns: [{ pathname: "/api/media/**", search: "" }, { pathname: "/images/**", search: "" }],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
