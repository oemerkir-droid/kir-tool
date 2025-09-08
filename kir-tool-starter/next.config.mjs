/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: { ignoreBuildErrors: false },
  eslint: { ignoreDuringBuilds: false },
  experimental: { serverActions: { allowedOrigins: ['*'] } }
}
export default nextConfig
