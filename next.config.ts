import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Aboarder was called Viadays; early builds of the app link to the old addresses.
  redirects: async () => [
    {
      source: "/viadays/:path*",
      destination: "/aboarder/:path*",
      permanent: true,
    },
    {
      source: "/:lang(en|pl|ru)/viadays/:path*",
      destination: "/:lang/aboarder/:path*",
      permanent: true,
    },
    // Wheelthy was called Roadlane; early builds of the app and its purchase screen link to the old addresses.
    {
      source: "/roadlane/:path*",
      destination: "/wheelthy/:path*",
      permanent: true,
    },
    {
      source: "/:lang(en|pl|ru)/roadlane/:path*",
      destination: "/:lang/wheelthy/:path*",
      permanent: true,
    },
  ],
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
      ],
    },
  ],
};

export default nextConfig;
