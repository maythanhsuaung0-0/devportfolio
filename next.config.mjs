// Import the bundle analyzer
import withBundleAnalyzer from '@next/bundle-analyzer';

// Enable bundle analyzer based on the environment variable
const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true', // Enable only when ANALYZE environment variable is set to 'true'
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: 'security',
  },
  async rewrites() {
    return [
      {
        source: '/github',
        destination: 'https://github.com/maythanhsuaung0-0'
      },

      {
        source: '/instagram',
        destination: 'https://www.instagram.com/she_shizuko_/'
      },
      {
        source: '/linkedin',
        destination: 'https://www.linkedin.com/in/maythanhsu'
      },


    ]
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.pinimg.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
};

// Export the configuration wrapped with the bundle analyzer
export default withAnalyzer(nextConfig);
