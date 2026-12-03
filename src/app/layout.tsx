// Layout raiz: envolve TODAS as páginas do site.
// Aqui definimos fontes, idioma (pt-BR), título padrão e o "Toaster"
// (componente que mostra notificações rápidas no canto da tela).
import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// Fonte principal do site: moderna, arredondada e fácil de ler.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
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
    // "dark" = tema escuro em todo o site (cores em globals.css, bloco .dark).
    <html lang="pt-BR" className="dark">
      <body
        className={`${jakarta.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
        <Toaster richColors theme="dark" position="top-right" />
      </body>
    </html>
  );
}
