import type { NextConfig } from "next";

// Cabeçalhos de segurança enviados em TODAS as páginas do NexLead.
const CABECALHOS_DE_SEGURANCA = [
  // Nenhum outro site pode colocar o NexLead escondido dentro dele (iframe)
  // para enganar o usuário a clicar em botões ("clickjacking").
  { key: "X-Frame-Options", value: "DENY" },
  // O navegador não "adivinha" o tipo dos arquivos (evita truques com arquivos).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Ao clicar num link para fora, os outros sites só veem o domínio, não a página inteira.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // O NexLead não usa câmera, microfone nem localização: deixa bloqueado.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Não anuncia "feito com Next.js" nas respostas (menos informação para curiosos).
  poweredByHeader: false,
  // Permite abrir o site de desenvolvimento ("npm run dev") em outros aparelhos
  // da sua rede de casa (ex.: celular no mesmo Wi-Fi), usando o IP do PC,
  // como http://192.168.0.15:3000. Não afeta o site publicado.
  allowedDevOrigins: ["192.168.*.*"],
  experimental: {
    // O editor de sites salva o HTML inteiro do site (pode passar de 1 MB).
    serverActions: { bodySizeLimit: "2mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: CABECALHOS_DE_SEGURANCA }];
  },
};

export default nextConfig;
