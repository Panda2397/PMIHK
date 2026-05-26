import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["192.168.0.225", "192.168.3.34", "10.14.193.122"],
  reactStrictMode: false,
};

export default nextConfig;
