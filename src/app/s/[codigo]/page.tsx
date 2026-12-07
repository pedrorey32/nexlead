// Página pública /s/[codigo]: mostra o site gerado para quem recebeu o link
// (ex.: o dono do comércio, pelo WhatsApp). Não precisa de login.
//
// Segurança: o site roda dentro de um <iframe sandbox> SEM "allow-same-origin",
// isolado do NexLead (não acessa contas nem cookies).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { criarClienteServidor } from "@/lib/supabase/server";

// Busca o site pelo código (uma vez só por visita, mesmo usado 2 vezes abaixo).
const buscarSite = cache(async (codigo: string) => {
  if (!/^[A-Za-z0-9_-]{12,40}$/.test(codigo)) return null;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.rpc("site_publico", { codigo });
  return (Array.isArray(data) ? data[0] : data) as { nome_comercio: string; html: string } | null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ codigo: string }>;
}): Promise<Metadata> {
  const site = await buscarSite((await params).codigo);
  return {
    title: site ? site.nome_comercio : "Site não encontrado",
    description: site ? `Prévia do novo site de ${site.nome_comercio}` : undefined,
    openGraph: site
      ? { title: site.nome_comercio, description: "Prévia do novo site", siteName: site.nome_comercio }
      : undefined,
    twitter: site ? { title: site.nome_comercio, description: "Prévia do novo site" } : undefined,
    applicationName: site?.nome_comercio,
    // Não aparece no Google: é uma prévia para o comércio, não o site oficial.
    robots: { index: false, follow: false },
  };
}

export default async function PaginaSitePublico({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const site = await buscarSite((await params).codigo);
  if (!site) notFound();

  return (
    <iframe
      title={site.nome_comercio}
      srcDoc={site.html}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
      className="fixed inset-0 z-50 size-full border-0 bg-white"
    />
  );
}
