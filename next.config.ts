import nextra from "nextra";
import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const monorepoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const isDev = process.env.NODE_ENV === "development";

const withNextra = nextra({
  contentDirBasePath: "/docs",
});

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    root: monorepoRoot,
  },
  ...(isDev
    ? {
        experimental: {
          turbopackFileSystemCacheForDev: false,
        },
      }
    : {}),
  async redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/favicon/favicon.ico",
        permanent: true,
      },
      {
        source: "/developers",
        destination: "/playground",
        permanent: false,
      },
      {
        source: "/docs/explorer/overview",
        destination: "/docs/explorer/explorer-overview",
        permanent: true,
      },
    ];
  },
  async headers() {
    if (!isDev) {
      return [];
    }

    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default withNextra(nextConfig);
