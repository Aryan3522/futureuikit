/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {},
  compress: true,
  experimental: {
    // Avoid long Turbopack cache writes and compaction on slow Windows drives.
    ...(process.platform === "win32" && { turbopackFileSystemCacheForDev: false }),
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "66.media.tumblr.com",
      },
    ],
  },
};

export default nextConfig;
