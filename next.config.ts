import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Pin the project root. Without this, Turbopack sees ~/package-lock.json
  // and can resolve "@/..." imports from the wrong folder.
  turbopack: { root: path.resolve(__dirname) },
  images: { formats: ['image/avif', 'image/webp'] },
  // Kept from the old site: short link to the Exchange talk folder.
  async redirects() {
    return [
      {
        source: '/xc',
        destination: 'https://drive.google.com/drive/folders/1YaHx_zjeM8nM9Gmmz_D5cPGy6qRXtOxZ?usp=sharing',
        permanent: false,
        basePath: false,
      },
    ];
  },
};

export default nextConfig;
