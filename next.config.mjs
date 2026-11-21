/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['three', 'lucide-react'],
  webpack: (config) => {
    config.externals = [...(config.externals || [])];
    return config;
  }
};

export default nextConfig;
