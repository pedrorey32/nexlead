// Página /painel: área logada. O middleware já bloqueia visitantes,
// mas conferimos de novo aqui por segurança.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { criarClienteServidor } from "@/lib/supabase/server";
import { sair } from "./actions";

export const metadata: Metadata = { title: "Painel — NexLead" };

// Nomes dos planos como aparecem para o usuário.
const NOMES_DOS_PLANOS: Record<string, string> = {
  gratis: "Grátis",
  mensal: "Mensal",
  vitalicio: "Vitalício",
};

export default async function PaginaPainel() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/entrar");

  // Busca o perfil (plano e créditos). O RLS garante que só vem o do próprio usuário.
  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, plano, creditos_busca, creditos_site")
    .eq("id", user.id)
    .maybeSingle();

  const nome =
    perfil?.nome ||
    (user.user_metadata?.nome as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email;

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="flex items-center justify-between gap-4">
        <span className="text-xl font-bold tracking-tight">NexLead</span>
        <form action={sair}>
          <Button type="submit" variant="outline" size="sm">
            Sair
          </Button>
        </form>
      </header>

      <section className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Olá, {nome}! 👋</h1>
        <p className="text-muted-foreground">
          Em breve você vai encontrar leads e gerar sites por aqui.
        </p>
      </section>

      {perfil ? (
        <section className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>Seu plano</CardDescription>
              <CardTitle>
                <Badge variant="secondary" className="text-base">
                  {NOMES_DOS_PLANOS[perfil.plano] ?? perfil.plano}
                </Badge>
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Créditos de busca</CardDescription>
              <CardTitle className="text-3xl">{perfil.creditos_busca}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Créditos de site</CardDescription>
              <CardTitle className="text-3xl">{perfil.creditos_site}</CardTitle>
            </CardHeader>
          </Card>
        </section>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Perfil não encontrado</CardTitle>
            <CardDescription>
              A tabela &quot;perfis&quot; ainda não existe no Supabase ou seu perfil não
              foi criado. Rode o SQL de supabase/migrations/0001_perfis.sql no
              SQL Editor do Supabase.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </main>
  );
}
