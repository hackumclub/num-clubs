import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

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

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url || !URL.canParse(url) || !["http:", "https:"].includes(new URL(url).protocol)) {
      throw new Error("Set NEXT_PUBLIC_SUPABASE_URL to the Supabase project URL before building.");
    }
  }

  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if ((phase === PHASE_PRODUCTION_BUILD || key) && !isPublicKey(key)) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to a publishable key or NEXT_PUBLIC_SUPABASE_ANON_KEY to a legacy anon key.");
  }

  return {
    ...nextConfig,
    env: key ? { NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key } : {},
  };
}

function isPublicKey(key: string | undefined): boolean {
  if (!key) return false;
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  const parts = key.split(".");
  if (parts.length !== 3) return false;
  try {
    return JSON.parse(Buffer.from(parts[1], "base64url").toString()).role === "anon";
  } catch {
    return false;
  }
}
