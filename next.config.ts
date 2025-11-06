import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      {
        source: '/xc',
        destination: 'https://drive.google.com/drive/folders/1YaHx_zjeM8nM9Gmmz_D5cPGy6qRXtOxZ?usp=sharing',
        permanent: false,
        basePath: false
      },
    ]
  },
};

export default nextConfig;
