/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [],
  },
  env: {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  },
  // Suppress deprecation warnings from Next.js internals
  experimental: {
    // suppressDeprecationWarnings: true, // This option is not recognized in Next.js 14.2.5
  },
};

module.exports = nextConfig;
