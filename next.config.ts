import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import createNextIntlPlugin from "next-intl/plugin";

initOpenNextCloudflareForDev();

const ONE_YEAR_CACHE = "public, max-age=31536000, immutable";
const ONE_DAY_CACHE = "public, max-age=86400, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    if (process.env.NODE_ENV !== "production") {
      return [];
    }

    return [
      {
        source: "/:path*(js|css|wasm|bin|png|jpg|jpeg|gif|webp|avif|ico|svg|woff|woff2|ttf)",
        headers: [
          {
            key: "Cache-Control",
            value: ONE_YEAR_CACHE,
          },
        ],
      },
      {
        source: "/:path*(json|txt|xml|webmanifest)",
        headers: [
          {
            key: "Cache-Control",
            value: ONE_DAY_CACHE,
          },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
