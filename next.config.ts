import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Family pages read SQLite on each request. Leave them dynamic.
  cacheComponents: false,
  partialPrefetching: false,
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
