// Página /painel/historico: mostra onde cada crédito foi gasto
// (buscas, sites gerados e créditos devolvidos), do mais novo para o mais antigo.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Globe, History, RotateCcw, Search, Wand2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { criarClienteServidor, obterUsuarioLogado } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Histórico de uso — NexLead" };

// Quantos registros mostrar (os mais recentes).
const LIMITE = 200;

// O servidor pode estar em outro fuso (ex.: Vercel usa UTC), então
// as datas são sempre mostradas no horário de Brasília.
const FUSO = "America/Sao_Paulo";

type Registro = {
  id: number;
  tipo: "busca" | "site" | "alteracao_site" | "devolucao_site";
  descricao: string | null;
  criado_em: string;
};

// Como cada tipo aparece na tela.
const TIPOS: Record<Registro["tipo"], { texto: string; icone: LucideIcon; classes: string; valor: string }> = {
  busca: {
    texto: "Busca de clientes",
    icone: Search,
    classes: "bg-primary/15 text-primary",
    valor: "−1 busca",
  },
  site: {
    texto: "Site gerado com IA",
    icone: Globe,
    classes: "bg-violet-500/15 text-violet-400",
    valor: "−1 site",
  },
  alteracao_site: {
    texto: "Alteração no site com IA",
    icone: Wand2,
    classes: "bg-violet-500/15 text-violet-400",
    valor: "−1 site",
  },
  devolucao_site: {
    texto: "Crédito devolvido (a IA não concluiu)",
    icone: RotateCcw,
    classes: "bg-success/15 text-success",
    valor: "+1 site",
  },
};

// "2026-12" no horário de Brasília (para saber o que é "este mês").
function mesDe(data: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit" })
    .format(data)
    .slice(0, 7);
}

// "07/12/2026" no horário de Brasília (para agrupar por dia).
function diaDe(data: Date) {
  return data.toLocaleDateString("pt-BR", { timeZone: FUSO });
}

// Título do grupo: "Hoje", "Ontem" ou "segunda-feira, 7 de dezembro de 2026".
function tituloDoDia(data: Date) {
  const agora = new Date();
  if (diaDe(data) === diaDe(agora)) return "Hoje";
  if (diaDe(data) === diaDe(new Date(agora.getTime() - 24 * 60 * 60 * 1000))) return "Ontem";
  return data.toLocaleDateString("pt-BR", {
    timeZone: FUSO,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function CartaoResumo({ titulo, valor, icone: Icone }: { titulo: string; valor: number; icone: LucideIcon }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-card p-5">
      <span className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
        <Icone className="size-5" />
      </span>
      <div>
        <p className="text-sm text-muted-foreground">{titulo}</p>
        <p className="text-2xl font-extrabold">{valor}</p>
      </div>
    </div>
  );
}

export default async function PaginaHistorico() {
  const supabase = await criarClienteServidor();
  const user = await obterUsuarioLogado();
  if (!user) redirect("/entrar");

  // O RLS garante que só vêm os registros do próprio usuário.
  const { data, error } = await supabase
    .from("uso_creditos")
    .select("id, tipo, descricao, criado_em")
    .order("criado_em", { ascending: false })
    .limit(LIMITE);

  if (error) console.error("[histórico] erro ao carregar", error);
  const registros = (data ?? []) as Registro[];

  // Resumo do mês atual.
  const mesAtual = mesDe(new Date());
  const doMes = registros.filter((r) => mesDe(new Date(r.criado_em)) === mesAtual);
  const buscasNoMes = doMes.filter((r) => r.tipo === "busca").length;
  const sitesNoMes =
    doMes.filter((r) => r.tipo === "site").length -
    doMes.filter((r) => r.tipo === "devolucao_site").length;

  // Agrupa por dia, mantendo a ordem (mais novo primeiro).
  const grupos: { titulo: string; itens: Registro[] }[] = [];
  for (const registro of registros) {
    const data = new Date(registro.criado_em);
    const titulo = tituloDoDia(data);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.titulo === titulo) ultimo.itens.push(registro);
    else grupos.push({ titulo, itens: [registro] });
  }

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Histórico de uso</h1>
        <p className="mt-1 text-muted-foreground">
          Veja onde cada crédito foi usado. Quer ver quanto ainda tem?{" "}
          <Link href="/painel/plano" className="font-medium text-primary hover:underline">
            Abra Meu plano
          </Link>
          .
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <CartaoResumo titulo="Buscas feitas este mês" valor={buscasNoMes} icone={Search} />
        <CartaoResumo titulo="Sites gerados com IA este mês" valor={Math.max(0, sitesNoMes)} icone={Globe} />
      </div>

      {error ? (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-muted-foreground">
          <strong className="text-foreground">Não foi possível carregar o histórico.</strong> Confira se
          o SQL 0007_historico_uso.sql foi executado no Supabase.
        </p>
      ) : registros.length === 0 ? (
        // Ainda não usou nenhum crédito.
        <section className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/50 px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <History className="size-7" />
          </span>
          <h2 className="text-lg font-bold">Nenhum crédito usado ainda</h2>
          <p className="max-w-md text-sm text-muted-foreground">
            Sempre que você fizer uma busca ou gerar um site com IA, o registro aparece aqui. Testes
            no modo de demonstração não gastam crédito, por isso não aparecem.
          </p>
          <Button asChild className="mt-2">
            <Link href="/painel/buscar">
              <Search /> Buscar clientes
            </Link>
          </Button>
        </section>
      ) : (
        <div className="flex flex-col gap-6">
          {grupos.map((grupo) => (
            <section key={grupo.titulo}>
              <h2 className="mb-2 text-sm font-semibold text-muted-foreground first-letter:uppercase">
                {grupo.titulo}
              </h2>
              <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
                {grupo.itens.map((registro) => {
                  const tipo = TIPOS[registro.tipo];
                  return (
                    <li key={registro.id} className="flex items-center gap-4 px-4 py-3">
                      <span
                        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${tipo.classes}`}
                      >
                        <tipo.icone className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {registro.descricao || tipo.texto}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tipo.texto} ·{" "}
                          {new Date(registro.criado_em).toLocaleTimeString("pt-BR", {
                            timeZone: FUSO,
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-sm font-semibold ${
                          registro.tipo === "devolucao_site" ? "text-success" : "text-muted-foreground"
                        }`}
                      >
                        {tipo.valor}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {registros.length === LIMITE && (
            <p className="text-center text-xs text-muted-foreground">
              Mostrando os {LIMITE} registros mais recentes.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
