/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // three/examples ships ESM; let Next transpile it for consistent bundling.
  transpilePackages: ['three'],
  async headers() {
    return [
      {
        // Long-lived caching for compressed 3D assets.
        source: '/models/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};
export default nextConfig;
