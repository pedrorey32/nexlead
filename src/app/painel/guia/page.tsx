// Página /painel/guia: passo a passo "Como vender sites" para iniciantes.
import type { Metadata } from "next";
import { GuiaVendas } from "./guia-vendas";

export const metadata: Metadata = { title: "Como vender sites — NexLead" };

export default function PaginaGuia() {
  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Como vender sites</h1>
        <p className="mt-1 text-muted-foreground">
          O caminho completo, da primeira busca ao primeiro pagamento. Siga na ordem e marque cada
          etapa quando terminar.
        </p>
      </div>
      <GuiaVendas />
    </main>
  );
}
