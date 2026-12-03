import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // capas dos trabalhos vêm das miniaturas do YouTube
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
  // o português mora na raiz; quem digitar /pt cai nela
  async redirects() {
    return [
      { source: "/pt", destination: "/", permanent: true },
      { source: "/pt/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
