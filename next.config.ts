import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js blocks dev-server scripts for any host other than "localhost". Allow the other ways people
  // open the dev site (127.0.0.1, a LAN IP from a phone, a .local hostname); otherwise the page loads
  // without JavaScript and the header buttons and hero animation never appear.
  allowedDevOrigins: [
    "127.0.0.1",
    "0.0.0.0",
    "*.local",
    "192.168.*.*",
    "10.*.*.*",
    "172.*.*.*",
  ],
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    // Pin the workspace root to this project (a stray lockfile in the home folder otherwise confuses root detection).
    root: __dirname,
  },
};

export default nextConfig;
