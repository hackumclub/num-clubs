import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Pin the workspace root to this project (a stray lockfile in the home folder otherwise confuses root detection).
    root: __dirname,
  },
};

export default nextConfig;
