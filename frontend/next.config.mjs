/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.PERKLY_EXPORT ? { output:"export", trailingSlash:true } : {}),
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
};

export default nextConfig;
