// Página /painel: tela inicial da área logada.
// O middleware já bloqueia visitantes, mas conferimos de novo aqui por segurança.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Check,
  Crown,
  MessageCircle,
  Search,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NOMES_DOS_PLANOS, type IdPlano } from "@/config/planos";
import { criarClienteServidor, obterUsuarioLogado } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Painel — NexLead" };

// Cartão de número (plano, créditos...).
function CartaoNumero({
  titulo,
  valor,
  detalhe,
  icone: Icone,
  cor,
}: {
  titulo: string;
  valor: React.ReactNode;
  detalhe: string;
  icone: LucideIcon;
  cor: string;
}) {
  return (
    <Card className="py-5">
      <CardContent className="flex items-center gap-4 px-5">
        <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl", cor)}>
          <Icone className="size-6" />
        </span>
        <div>
          <p className="text-sm text-muted-foreground">{titulo}</p>
          <p className="text-2xl font-extrabold tracking-tight">{valor}</p>
          <p className="text-xs text-muted-foreground">{detalhe}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function PaginaPainel() {
  const supabase = await criarClienteServidor();
  const user = await obterUsuarioLogado();

  if (!user) redirect("/entrar");

  // Busca tudo AO MESMO TEMPO (mais rápido do que um depois do outro):
  // - o perfil (plano e créditos). O RLS garante que só vem o do próprio usuário.
  // - quantos leads o usuário salvou, quantos já fechou e quantos sites gerou (para o guia abaixo).
  const [{ data: perfil }, { count: totalLeads }, { count: totalFechados }, { count: totalSites }] =
    await Promise.all([
    supabase
      .from("perfis")
      .select("nome, plano, creditos_busca, creditos_site")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("leads").select("id", { count: "exact", head: true }),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "fechado"),
    supabase.from("sites").select("id", { count: "exact", head: true }),
  ]);

  const nomeCompleto = perfil?.nome || user.nomeDoCadastro || user.email || "";
  const primeiroNome = nomeCompleto.split(" ")[0];

  // Guia de primeiros passos: cada passo fica "feito" sozinho.
  const passos = [
    { titulo: "Criar conta e assinar", texto: "Tudo pronto para começar!", icone: UserPlus, feito: true },
    {
      titulo: "Encontrar e salvar um cliente",
      texto: "Busque comércios sem site e clique em Salvar.",
      icone: Search,
      feito: (totalLeads ?? 0) > 0,
      link: "/painel/buscar",
    },
    {
      titulo: "Gerar a prévia de um site",
      texto: "Em Meus clientes, abra o comércio e clique em \"Gerar prévia do site\".",
      icone: Sparkles,
      feito: (totalSites ?? 0) > 0,
      link: "/painel/leads",
    },
    {
      titulo: "Fechar seu primeiro cliente",
      texto: "Chame no WhatsApp e mova o cliente para \"Fechado\".",
      icone: MessageCircle,
      feito: (totalFechados ?? 0) > 0,
      link: "/painel/leads",
    },
  ];
  const concluidos = passos.filter((passo) => passo.feito).length;

  return (
    <main className="flex flex-col gap-8">
      {/* Boas-vindas */}
      <section className="relative overflow-hidden rounded-2xl border bg-card p-6 sm:p-8">
        <div className="absolute -top-24 -right-24 size-72 rounded-full bg-primary/20 blur-3xl" />
        <p className="relative text-sm font-medium text-primary">Bem-vindo de volta</p>
        <h1 className="relative mt-1 text-3xl font-extrabold tracking-tight">
          Olá, {primeiroNome}! 👋
        </h1>
        <p className="relative mt-2 max-w-xl text-muted-foreground">
          Encontre comércios sem site no seu bairro e ofereça um site profissional para
          eles.
        </p>
        <Button asChild className="relative mt-5">
          <Link href="/painel/buscar">
            <Search /> Buscar clientes agora
          </Link>
        </Button>
      </section>

      {/* Números */}
      {perfil ? (
        <section className="grid gap-4 sm:grid-cols-3">
          <CartaoNumero
            titulo="Seu plano"
            valor={NOMES_DOS_PLANOS[perfil.plano as IdPlano] ?? perfil.plano}
            detalhe="Assinatura ativa"
            icone={Crown}
            cor="bg-amber-500/15 text-amber-400"
          />
          <CartaoNumero
            titulo="Créditos de busca"
            valor={perfil.creditos_busca}
            detalhe="1 crédito = até 20 comércios"
            icone={Search}
            cor="bg-primary/15 text-primary"
          />
          <CartaoNumero
            titulo="Créditos de site"
            valor={perfil.creditos_site}
            detalhe="1 crédito = 1 prévia com IA"
            icone={Sparkles}
            cor="bg-success/15 text-success"
          />
        </section>
      ) : (
        <Card>
          <CardContent>
            <p className="font-semibold">Perfil não encontrado</p>
            <p className="mt-1 text-sm text-muted-foreground">
              A tabela &quot;perfis&quot; ainda não existe no Supabase ou seu perfil não foi
              criado. Rode o SQL de supabase/migrations/0001_perfis.sql no SQL Editor do
              Supabase.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Primeiros passos */}
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Primeiros passos</h2>
            <p className="text-sm text-muted-foreground">
              Siga o caminho até o seu primeiro cliente.
            </p>
          </div>
          <Badge variant="secondary">
            {concluidos} de {passos.length}
          </Badge>
        </div>

        {/* Barra de progresso */}
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(concluidos / passos.length) * 100}%` }}
          />
        </div>

        <ol className="mt-5 grid gap-3 md:grid-cols-2">
          {passos.map((passo, indice) => {
            const conteudo = (
              <div
                className={cn(
                  "flex h-full items-start gap-4 rounded-xl border bg-card p-4 transition-colors",
                  passo.link && !passo.feito && "hover:border-primary",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    passo.feito
                      ? "bg-success text-success-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {passo.feito ? <Check className="size-5" /> : <passo.icone className="size-5" />}
                </span>
                <div className="flex-1">
                  <p className={cn("font-semibold", passo.feito && "text-muted-foreground line-through")}>
                    {indice + 1}. {passo.titulo}
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{passo.texto}</p>
                </div>
                {passo.link && !passo.feito && (
                  <ArrowRight className="mt-2 size-4 shrink-0 text-primary" />
                )}
              </div>
            );
            return (
              <li key={passo.titulo}>
                {passo.link && !passo.feito ? <Link href={passo.link}>{conteudo}</Link> : conteudo}
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
