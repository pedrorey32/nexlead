// Layout raiz: envolve TODAS as páginas do site.
// Aqui definimos fontes, idioma (pt-BR), título padrão e o "Toaster"
// (componente que mostra notificações rápidas no canto da tela).
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { FundoAnimado } from "@/components/efeitos/fundo-animado";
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

const DESCRICAO =
  "Encontre comércios locais sem site e gere um site com IA para oferecer a eles.";

// Informações que aparecem na aba do navegador, no Google e na prévia do
// link quando alguém compartilha o site (WhatsApp, Instagram etc.).
// A imagem da prévia é gerada em src/app/opengraph-image.tsx.
export const metadata: Metadata = {
  // Endereço do site; usado para montar o link completo da imagem de prévia.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "NexLead — Encontre clientes sem site",
  description: DESCRICAO,
  applicationName: "NexLead",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "NexLead",
    title: "NexLead — Encontre clientes sem site",
    description: DESCRICAO,
  },
  twitter: {
    card: "summary_large_image",
    title: "NexLead — Encontre clientes sem site",
    description: DESCRICAO,
  },
};

// Cor da barra do navegador no celular (combina com o tema escuro).
export const viewport: Viewport = {
  themeColor: "#0b1220",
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
        {/* Gradiente que se mexe bem devagar atrás de todas as páginas */}
        <FundoAnimado />
        {children}
        <Toaster richColors theme="dark" position="top-right" />
      </body>
    </html>
  );
}
