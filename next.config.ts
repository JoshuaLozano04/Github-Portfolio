import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The site is one page now; send the old page URLs to their matching sections.
  async redirects() {
    return [
      { source: '/about', destination: '/#about', permanent: true },
      { source: '/projects', destination: '/#projects', permanent: true },
      { source: '/contacts', destination: '/#contact', permanent: true }
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'github-readme-stats.vercel.app'
      },
      {
        protocol: 'https',
        hostname: 'github-readme-activity-graph.vercel.app'
      }
    ]
  }
};

export default nextConfig;