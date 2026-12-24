import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  output: "standalone",
  serverExternalPackages: ["pdfkit", "pdfjs-dist"],
}

export default nextConfig
