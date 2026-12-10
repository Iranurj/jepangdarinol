import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Portabilitas: output "standalone" hanya untuk Docker/self-host
  // (NEXT_OUTPUT=standalone). Deploy Cloudflare Pages memakai output bawaan
  // karena adapter next-on-pages tidak mendukung mode standalone.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
};

export default nextConfig;
