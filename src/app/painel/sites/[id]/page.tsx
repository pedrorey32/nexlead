// Página /painel/sites/[id]: pré-visualização de um site gerado.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { VisualizadorSite } from "./visualizador-site";

export const metadata: Metadata = { title: "Site gerado — NexLead" };

export default async function PaginaSite({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await criarClienteServidor();
  // O RLS garante que só vem se o site for do usuário logado.
  const { data: site } = await supabase
    .from("sites")
    .select("id, nome_comercio, origem, html, criado_em, lead_id")
    .eq("id", id)
    .maybeSingle();
  if (!site) notFound();

  return <VisualizadorSite site={site} />;
}
