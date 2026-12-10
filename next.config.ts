import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Portabilitas: output mandiri agar bisa dijalankan via Docker maupun serverless.
  output: "standalone",
};

export default nextConfig;
