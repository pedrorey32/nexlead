// Página /painel/plano: plano atual, créditos e dados da conta.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock, CreditCard, Globe, Mail, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NOMES_DOS_PLANOS, PLANOS, type IdPlano } from "@/config/planos";
import { criarClienteServidor } from "@/lib/supabase/server";
import { FormularioNome } from "./formulario-nome";
import { FormularioSenha } from "./formulario-senha";

export const metadata: Metadata = { title: "Meu plano — NexLead" };

// Barra mostrando quantos créditos ainda restam do mês.
function BarraCreditos({
  titulo,
  detalhe,
  restantes,
  doPlano,
  icone: Icone,
}: {
  titulo: string;
  detalhe: string;
  restantes: number;
  doPlano: number;
  icone: typeof Search;
}) {
  const porcentagem = doPlano > 0 ? Math.min(100, Math.round((restantes / doPlano) * 100)) : 0;
  const acabando = porcentagem <= 15;
  return (
    <div className="rounded-xl border bg-muted/30 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Icone className="size-4 text-primary" /> {titulo}
      </div>
      <p className="mt-2 text-2xl font-extrabold">
        {restantes}
        <span className="text-sm font-medium text-muted-foreground"> de {doPlano} no mês</span>
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={acabando ? "h-full rounded-full bg-amber-400" : "h-full rounded-full bg-primary"}
          style={{ width: `${porcentagem}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{detalhe}</p>
    </div>
  );
}

export default async function PaginaPlano() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");

  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, plano, creditos_busca, creditos_site, renova_em, criado_em")
    .eq("id", user.id)
    .maybeSingle();

  const idPlano = (perfil?.plano ?? "inativo") as IdPlano;
  const plano = PLANOS.find((p) => p.id === idPlano);

  // Formas de entrar que esta conta usa (e-mail e senha, Google...).
  const provedores = new Set((user.identities ?? []).map((identidade) => identidade.provider));
  const temSenha = provedores.has("email");

  const formatarData = (data: string | null | undefined) =>
    data ? new Date(data).toLocaleDateString("pt-BR") : null;

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Meu plano</h1>
        <p className="mt-1 text-muted-foreground">Sua assinatura, seus créditos e seus dados.</p>
      </div>

      {/* ---------- Plano e créditos ---------- */}
      <section className="relative overflow-hidden rounded-2xl border bg-card p-6">
        <div className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <CreditCard className="size-6" />
              </span>
              <div>
                <p className="text-sm text-muted-foreground">Plano atual</p>
                <p className="flex items-center gap-2 text-2xl font-extrabold">
                  {NOMES_DOS_PLANOS[idPlano] ?? idPlano}
                  <Badge className="bg-success/15 text-success hover:bg-success/15">Ativo</Badge>
                </p>
                {plano && (
                  <p className="text-sm text-muted-foreground">
                    {plano.preco} {plano.periodo}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start gap-1 sm:items-end">
              <Button variant="outline" disabled>
                Gerenciar assinatura
              </Button>
              <span className="text-xs text-muted-foreground">
                Pagamentos e faturas disponíveis em breve
              </span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <BarraCreditos
              titulo="Buscas de clientes"
              detalhe="1 crédito = 1 busca com até 20 comércios."
              restantes={perfil?.creditos_busca ?? 0}
              doPlano={plano?.creditosBuscaPorMes ?? 0}
              icone={Search}
            />
            <BarraCreditos
              titulo="Sites com IA"
              detalhe="1 crédito = 1 site gerado com IA."
              restantes={perfil?.creditos_site ?? 0}
              doPlano={plano?.creditosSitePorMes ?? 0}
              icone={Globe}
            />
          </div>

          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <CalendarClock className="size-4" />
            {formatarData(perfil?.renova_em)
              ? `Seus créditos são renovados em ${formatarData(perfil?.renova_em)}.`
              : "Seus créditos são renovados todo mês, na data da sua assinatura."}
            <Link href="/painel/historico" className="ml-auto font-medium text-primary hover:underline">
              Ver histórico de uso
            </Link>
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---------- Dados da conta ---------- */}
        <section className="flex flex-col gap-5 rounded-2xl border bg-card p-6">
          <div>
            <h2 className="text-lg font-bold">Seus dados</h2>
            <p className="text-sm text-muted-foreground">
              Seu nome aparece no painel e assina as mensagens prontas.
            </p>
          </div>

          <FormularioNome nomeInicial={perfil?.nome ?? ""} />

          <div className="flex flex-col gap-3 border-t pt-4 text-sm">
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground" />
              <span className="text-muted-foreground">E-mail:</span>
              <span className="truncate font-medium">{user.email}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground">Formas de entrar:</span>
              {temSenha && <Badge variant="secondary">E-mail e senha</Badge>}
              {provedores.has("google") && <Badge variant="secondary">Google</Badge>}
            </div>
            {formatarData(perfil?.criado_em) && (
              <p className="text-xs text-muted-foreground">
                Conta criada em {formatarData(perfil?.criado_em)}.
              </p>
            )}
          </div>
        </section>

        {/* ---------- Senha ---------- */}
        <section className="flex flex-col gap-5 rounded-2xl border bg-card p-6">
          <div>
            <h2 className="text-lg font-bold">{temSenha ? "Trocar senha" : "Criar uma senha"}</h2>
            <p className="text-sm text-muted-foreground">
              {temSenha
                ? "Escolha uma nova senha com pelo menos 6 caracteres."
                : "Você entra com o Google. Criando uma senha, também poderá entrar com e-mail e senha."}
            </p>
          </div>
          <FormularioSenha />
        </section>
      </div>
    </main>
  );
}
