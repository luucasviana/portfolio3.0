import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        // nenhum outro site põe esta página num quadro. Não pode ser 'none': o verificador de robôs abre um do próprio site
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
      ],
    },
    // uma imagem trocada com o mesmo nome aparece para todos em até um dia. As páginas dos projetos moram na mesma pasta e ficam de fora
    { source: "/projetos/:arquivo(.*\\.(?:webp|jpg))", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
  ],
};

export default nextConfig;
