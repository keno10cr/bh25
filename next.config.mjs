/** @type {import('next').NextConfig} */
const nextConfig = {
  compiler: {
    styledComponents: true,
  },
  serverExternalPackages: ["maplibre-gl", "ical-generator", "node-ical"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "blessedhouse\\.info" }],
        destination: "https://www.blessedhouse.info/:path*",
        permanent: true,
      },
      {
        source: "/welcome",
        destination: "/pvg",
        permanent: true,
      },
      {
        source: "/bienvenidos",
        destination: "/pvg",
        permanent: true,
      },
      {
        source: "/bienvenidas",
        destination: "/pvg",
        permanent: true,
      },
      {
        source: "/legal",
        destination: "/",
        permanent: true,
      },
      {
        source: "/tennis",
        destination: "/activities/playa-negra-tennis",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
