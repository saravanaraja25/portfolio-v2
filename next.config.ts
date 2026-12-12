import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Pin the project root. Without this, Turbopack sees ~/package-lock.json
  // and can resolve "@/..." imports from the wrong folder.
  turbopack: { root: path.resolve(__dirname) },
  images: { formats: ['image/avif', 'image/webp'] },
};

export default nextConfig;
