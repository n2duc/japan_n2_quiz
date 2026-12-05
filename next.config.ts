import type { NextConfig } from "next"
import { linguiMacroSwcPlugin } from "@lingui/swc-plugin/options"

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  experimental: {
    swcPlugins: [linguiMacroSwcPlugin()],
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
