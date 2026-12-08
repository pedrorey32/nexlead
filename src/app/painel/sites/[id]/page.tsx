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
  // As 2 buscas vão AO MESMO TEMPO (mais rápido do que uma depois da outra):
  // - o site (o RLS garante que só vem se for do usuário logado). "*" (e não a
  //   lista de colunas) para continuar funcionando se algum SQL novo ainda não
  //   tiver sido executado;
  // - o primeiro nome do usuário (assina a mensagem com o link).
  const [{ data: site }, seuNome] = await Promise.all([
    supabase.from("sites").select("*, leads(whatsapp, nome)").eq("id", id).maybeSingle(),
    primeiroNomeDoUsuario(),
  ]);
  if (!site) notFound();

  // WhatsApp do comércio (para enviar o link direto para ele).
  const relacao = site.leads as { whatsapp: string | null } | { whatsapp: string | null }[] | null;
  const whatsapp = (Array.isArray(relacao) ? relacao[0]?.whatsapp : relacao?.whatsapp) ?? null;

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
        tem_versao_anterior: Boolean(site.html_anterior),
      }}
      whatsappDoComercio={whatsapp}
      seuNome={seuNome}
    />
  );
}
