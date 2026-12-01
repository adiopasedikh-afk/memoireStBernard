import type { NextConfig } from "next";

const DEFAULT_BACKEND_API_URL = process.env.NODE_ENV === 'development'
  ? 'http://127.0.0.1:8098'
  : 'https://bd.sanspapiersaintbernard.site';
const BACKEND_TUNNEL_URL = process.env.BACKEND_API_URL || DEFAULT_BACKEND_API_URL;

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', '[::1]'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'thumb.wikimedia.org',
        pathname: '/wikipedia/commons/thumb/**',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'cdn-hub.ina.fr',
        pathname: '/notice/690x517/32a/CAB96044493.jpeg',
        search: '',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${BACKEND_TUNNEL_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
