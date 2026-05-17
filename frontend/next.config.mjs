/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    // Allow any HTTPS image source — admins can paste URLs from Cloudinary,
    // CDNs, or any other provider without needing per-domain config changes.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
