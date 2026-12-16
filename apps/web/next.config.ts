import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { STOCK_LOGO_HOST } from "./config/constants/stock";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  transpilePackages: ["@tickr/shared"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: STOCK_LOGO_HOST, pathname: "/logos/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
