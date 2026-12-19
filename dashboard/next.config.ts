import type { NextConfig } from "next";

// The browser only ever talks to the dashboard's own origin; Next.js forwards API calls
// to the backend, so the refresh-token cookie is first-party and no CORS is involved.
const apiTarget = process.env.API_PROXY_TARGET ?? "http://localhost:3000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // AuthProvider holds a loading spinner until client session restore finishes, so SSR does
  // not render route segments; validate instant UI only where segments opt in explicitly.
  experimental: {
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${apiTarget}/api/v1/:path*` }];
  },
};

export default nextConfig;
