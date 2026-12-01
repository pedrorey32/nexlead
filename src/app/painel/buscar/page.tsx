// Página /painel/buscar: procura comércios sem site.
// Aqui (no servidor) só lemos o saldo de créditos; a busca em si
// acontece no componente FormularioBusca, que chama /api/leads/buscar.
import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { FormularioBusca } from "./formulario-busca";

export const metadata: Metadata = { title: "Buscar leads — NexLead" };

export default async function PaginaBuscar() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: perfil } = user
    ? await supabase
        .from("perfis")
        .select("creditos_busca")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Buscar leads</h1>
        <p className="text-muted-foreground">
          Escolha um nicho e uma cidade. Mostramos só os comércios que ainda não
          têm site próprio.
        </p>
      </div>
      <FormularioBusca creditosIniciais={perfil?.creditos_busca ?? 0} />
    </main>
  );
}
