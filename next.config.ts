import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: false,
  reactCompiler: true,
  async redirects() {
    return [
      {
        source: "/super-admin",
        destination: "/platform-prime",
        permanent: true,
      },
      {
        source: "/super-admin/:path*",
        destination: "/platform-prime/:path*",
        permanent: true,
      },
      {
        source: "/platform",
        destination: "/platform-prime",
        permanent: true,
      },
      {
        source: "/platform/:path*",
        destination: "/platform-prime/:path*",
        permanent: true,
      },
      {
        source: "/plateform",
        destination: "/platform-prime",
        permanent: true,
      },
      {
        source: "/plateform/:path*",
        destination: "/platform-prime/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/platform-prime",
        destination: "/super-admin",
      },
      {
        source: "/platform-prime/:path*",
        destination: "/super-admin/:path*",
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.s3.*.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '*.s3.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'serviots-ai-chat-bot.s3.ap-south-1.amazonaws.com',
      },
    ],
  },
};

export default nextConfig;
