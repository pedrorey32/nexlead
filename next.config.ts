import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite abrir o site de desenvolvimento ("npm run dev") em outros aparelhos
  // da sua rede de casa (ex.: celular no mesmo Wi-Fi), usando o IP do PC,
  // como http://192.168.0.15:3000. Não afeta o site publicado.
  allowedDevOrigins: ["192.168.*.*"],
};

export default nextConfig;
