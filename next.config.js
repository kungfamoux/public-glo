/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['localhost', 'your-api-domain.com'], // Add your image domains here
  },
  // Handle static exports if needed
  // output: 'export', // Uncomment if you're doing a static export
  // Add other Next.js configurations as needed
};

module.exports = nextConfig;
