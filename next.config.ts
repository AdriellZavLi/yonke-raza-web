import type { NextConfig } from "next";

const outputMode = process.env.NEXT_OUTPUT_MODE ?? "export";

const nextConfig: NextConfig = {
  ...(outputMode === "export"
    ? { output: "export" as const }
    : outputMode === "standalone"
      ? { output: "standalone" as const }
      : {}),
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
