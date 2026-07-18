import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "static.markaz.app" },
      { protocol: "https", hostname: "content.public.markaz.app" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/googleaeb8dc0d4f238adc.html",
        destination: "/api/verify-google",
      },
    ];
  },
};

export default nextConfig;
