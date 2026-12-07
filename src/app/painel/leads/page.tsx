// Página /painel/leads: quadro (Kanban) com os leads salvos.
// Aqui (no servidor) buscamos os leads; o quadro interativo fica em QuadroLeads.
import type { Metadata } from "next";
import { normalizarLead } from "@/lib/leads";
import { primeiroNomeDoUsuario } from "@/lib/perfil";
import { criarClienteServidor } from "@/lib/supabase/server";
import { QuadroLeads } from "./quadro-leads";

export const metadata: Metadata = { title: "Meus clientes — NexLead" };

export default async function PaginaLeads() {
  const supabase = await criarClienteServidor();
  // O RLS garante que só vêm os leads do usuário logado.
  const { data: leads, error } = await supabase
    .from("leads")
    .select("*")
    .order("atualizado_em", { ascending: false })
    .limit(1000);
  const seuNome = await primeiroNomeDoUsuario(); // assina as mensagens prontas

  // Site mais recente de cada lead (para mostrar "Ver site" nos detalhes).
  // Se a tabela "sites" ainda não existir, simplesmente não mostra.
  const { data: sites } = await supabase
    .from("sites")
    .select("id, lead_id")
    .not("lead_id", "is", null)
    .order("criado_em", { ascending: false })
    .limit(1000);
  const sitePorLead: Record<string, string> = {};
  for (const site of sites ?? []) {
    if (site.lead_id && !sitePorLead[site.lead_id]) sitePorLead[site.lead_id] = site.id;
  }

  return (
    <main className="flex flex-col gap-6">
      {error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-6 text-sm">
          <p className="font-semibold text-destructive">Não foi possível carregar seus clientes.</p>
          <p className="mt-1 text-muted-foreground">
            Confira se o SQL supabase/migrations/0004_leads.sql foi executado no Supabase.
          </p>
        </div>
      ) : (
        <QuadroLeads
          leadsIniciais={(leads ?? []).map(normalizarLead)} seuNome={seuNome}
          sitePorLead={sitePorLead}
        />
      )}
    </main>
  );
}
