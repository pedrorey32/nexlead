// Página /painel/sites/[id]: pré-visualização de um site gerado.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { primeiroNomeDoUsuario } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/server";
import { VisualizadorSite } from "./visualizador-site";

export const metadata: Metadata = { title: "Site gerado — NexLead" };

export default async function PaginaSite({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await criarClienteServidor();
  // O RLS garante que só vem se o site for do usuário logado.
  const { data: site } = await supabase
    .from("sites")
    // "*" (e não a lista de colunas) para continuar funcionando mesmo se o
    // SQL 0006 (link público) ainda não tiver sido executado.
    .select("*, leads(whatsapp, nome)")
    .eq("id", id)
    .maybeSingle();
  if (!site) notFound();

  // WhatsApp do comércio (para enviar o link direto para ele).
  const relacao = site.leads as { whatsapp: string | null } | { whatsapp: string | null }[] | null;
  const whatsapp = (Array.isArray(relacao) ? relacao[0]?.whatsapp : relacao?.whatsapp) ?? null;

  const seuNome = await primeiroNomeDoUsuario(); // assina a mensagem com o link

  return (
    <VisualizadorSite
      site={{
        id: site.id,
        nome_comercio: site.nome_comercio,
        origem: site.origem,
        html: site.html,
        criado_em: site.criado_em,
        lead_id: site.lead_id,
        link_publico: site.link_publico ?? null,
        alteracoes_usadas: site.alteracoes_usadas ?? 0,
        tem_versao_anterior: Boolean(site.html_anterior),
      }}
      whatsappDoComercio={whatsapp}
      seuNome={seuNome}
    />
  );
}
