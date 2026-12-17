// Página /painel/sites: lista dos sites gerados pelo usuário.
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { infoDoNicho } from "@/lib/gerador-site/dados";
import { criarClienteServidor } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sites gerados — NexLead" };

export default async function PaginaSites() {
  const supabase = await criarClienteServidor();
  // Não traz o HTML aqui (é grande); só o necessário para a lista.
  const { data: sites, error } = await supabase
    .from("sites")
    .select("id, nome_comercio, origem, criado_em, leads(categoria)")
    .order("criado_em", { ascending: false })
    .limit(200);

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Sites gerados</h1>
        <p className="mt-1 text-muted-foreground">
          Veja, baixe e mostre para o comércio o site que você criou para ele.
        </p>
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-6 text-sm">
          <p className="font-semibold text-destructive">Não foi possível carregar seus sites.</p>
          <p className="mt-1 text-muted-foreground">
            Confira se o SQL supabase/migrations/0005_sites.sql foi executado no Supabase.
          </p>
        </div>
      ) : !sites?.length ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Globe className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Você ainda não gerou nenhuma prévia</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Abra um cliente em <strong>Meus clientes</strong> (ou na busca) e clique em{" "}
            <strong>Gerar prévia do site</strong>. Em instantes ela fica pronta para você mostrar ao
            comércio.
          </p>
          <Button asChild className="mt-5">
            <Link href="/painel/leads">
              <Users /> Abrir Meus clientes
            </Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sites.map((site) => {
            // "leads" vem como objeto (ou lista, dependendo da versão do Supabase).
            const relacao = site.leads as { categoria: string | null } | { categoria: string | null }[] | null;
            const categoria = Array.isArray(relacao) ? relacao[0]?.categoria : relacao?.categoria;
            const nicho = infoDoNicho(categoria);
            return (
              <li key={site.id}>
                <Link
                  href={`/painel/sites/${site.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10"
                >
                  {/* "Capa" com as cores do nicho */}
                  <div
                    className="flex h-32 items-center justify-center text-5xl"
                    style={{
                      background: `radial-gradient(circle at 80% 0%, ${nicho.corPrincipal}99, transparent 60%), ${nicho.corEscura}`,
                    }}
                  >
                    {nicho.emoji}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-bold leading-tight">{site.nome_comercio}</h2>
                      {site.origem === "demonstracao" ? (
                        <Badge variant="secondary" className="shrink-0">Demonstração</Badge>
                      ) : (
                        <Badge className="shrink-0 bg-primary/15 text-primary">IA</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {categoria ?? "Comércio"} · criado em{" "}
                      {new Date(site.criado_em).toLocaleDateString("pt-BR")}
                    </p>
                    <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-medium text-primary">
                      Ver site <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
