import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["framer-motion", "lucide-react", "@tabler/icons-react", "recharts"],
  },
  async redirects() {
    return [
      { source: "/admin", destination: "/super-admin/dashboard", permanent: true },
      { source: "/admin/pengguna", destination: "/super-admin/pengguna", permanent: true },
      { source: "/admin/persetujuan", destination: "/super-admin/persetujuan", permanent: true },
      { source: "/admin/posyandu", destination: "/super-admin/posyandu", permanent: true },
      { source: "/admin/rekapitulasi", destination: "/super-admin/rekapitulasi", permanent: true },
      { source: "/kelola-landing", destination: "/super-admin/kelola-landing", permanent: true },
      { source: "/landing", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
