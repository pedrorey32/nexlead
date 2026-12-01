// Layout raiz: envolve TODAS as páginas do site.
// Aqui definimos fontes, idioma (pt-BR), título padrão e o "Toaster"
// (componente que mostra notificações rápidas no canto da tela).
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Informações que aparecem na aba do navegador e no Google.
export const metadata: Metadata = {
  title: "NexLead — Encontre clientes sem site",
  description:
    "Encontre comércios locais sem site e gere um site com IA para oferecer a eles.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
