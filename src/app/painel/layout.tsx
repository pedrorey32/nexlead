// Layout da área logada (/painel e subpáginas).
// Computador: menu lateral fixo à esquerda. Celular: barra no topo.
// Quem NÃO tem assinatura ativa vê só a tela de escolher plano.
import Link from "next/link";
import { Coins } from "lucide-react";
import { BotaoSair } from "@/components/auth/botao-sair";
import { PlanetaTerra } from "@/components/efeitos/planeta-terra";
import { Logo } from "@/components/marca/logo";
import { MenuPainel } from "@/components/painel/menu-painel";
import { TelaAssinatura } from "@/components/painel/tela-assinatura";
import { temPlanoAtivo } from "@/config/planos";
import { emailEhAdmin } from "@/lib/admin";
import { criarClienteServidor, obterUsuarioLogado } from "@/lib/supabase/server";

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  // Busca nome, plano e créditos.
  // (o login é conferido rápido, sem ir até o Supabase; veja obterUsuarioLogado)
  const supabase = await criarClienteServidor();
  const user = await obterUsuarioLogado();
  const { data: perfil } = user
    ? await supabase
        .from("perfis")
        .select("nome, plano, creditos_busca, creditos_site")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  const nome = perfil?.nome || user?.email || "Usuário";
  const inicial = nome.trim().charAt(0).toUpperCase();
  const admin = emailEhAdmin(user?.email); // mostra o item "Administração" no menu

  // Sem assinatura ativa: mostra os planos no lugar do painel.
  // (o administrador sempre entra, para conseguir abrir a Administração)
  if (!temPlanoAtivo(perfil?.plano) && !admin) {
    const primeiroNome = perfil?.nome ? perfil.nome.split(" ")[0] : "";
    return <TelaAssinatura primeiroNome={primeiroNome} />;
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      {/* ---------- Menu lateral (computador) ---------- */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r bg-sidebar p-4 lg:flex">
        <Link href="/painel" className="px-2 py-1">
          <Logo />
        </Link>

        <div className="mt-8 flex-1">
          <MenuPainel orientacao="vertical" mostrarAdmin={admin} />
        </div>

        {/* Créditos */}
        {perfil && (
          <Link
            href="/painel/plano"
            className="block rounded-xl border bg-card p-3 text-sm transition-colors hover:border-primary/50"
          >
            <p className="flex items-center gap-1.5 font-semibold">
              <Coins className="size-4 text-primary" /> Seus créditos
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-lg bg-muted py-1.5">
                <dt className="text-[11px] text-muted-foreground">Buscas</dt>
                <dd className="text-lg font-bold">{perfil.creditos_busca}</dd>
              </div>
              <div className="rounded-lg bg-muted py-1.5">
                <dt className="text-[11px] text-muted-foreground">Sites</dt>
                <dd className="text-lg font-bold">{perfil.creditos_site}</dd>
              </div>
            </dl>
          </Link>
        )}

        {/* Usuário + sair */}
        <div className="mt-4 flex items-center gap-3 border-t pt-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">
            {inicial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{nome}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <div className="mt-3 [&>button]:w-full">
          <BotaoSair />
        </div>
      </aside>

      {/* ---------- Barra do topo (celular) ---------- */}
      <header className="sticky top-0 z-30 border-b bg-background/90 px-4 pt-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between">
          <Link href="/painel">
            <Logo className="text-lg" />
          </Link>
          <BotaoSair />
        </div>
        <div className="mt-3">
          <MenuPainel orientacao="horizontal" mostrarAdmin={admin} />
        </div>
      </header>

      {/* ---------- Planeta Terra girando no FUNDO do painel ----------
          Fica no canto inferior direito, grande e com parte "saindo" da tela
          (translate 18%), atrás de tudo (-z-10). Um pouco transparente (opacity-70)
          para não atrapalhar a leitura. Não recebe cliques
          (pointer-events-none). Para mudar: w-[...] = tamanho, opacity-[...] = força. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-0 bottom-0 -z-10 w-[min(130vw,58rem)] translate-x-[18%] translate-y-[18%] opacity-70"
      >
        <PlanetaTerra />
      </div>

      {/* ---------- Conteúdo da página ---------- */}
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </div>
    </div>
  );
}
