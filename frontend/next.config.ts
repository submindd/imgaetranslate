import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "8000" },
    ],
  },
  // Fabric.js 需要浏览器 API
  reactStrictMode: true,
};

export default nextConfig;
