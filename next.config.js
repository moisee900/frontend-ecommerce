/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Ignorer les erreurs TypeScript pendant le build
    ignoreBuildErrors: false,
  },
  async rewrites() {
    const backendUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
    unoptimized: true,
  },
  allowedDevOrigins: ['localhost', '127.0.0.1', '192.168.137.235'],
}

module.exports = nextConfig
