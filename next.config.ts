import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "multimediasystem8.147.93.180.192.sslip.io" },
    ],
  },
};

export default nextConfig;
