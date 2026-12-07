// Página /painel/admin: painel do administrador (só para os e-mails em ADMIN_EMAILS).
// Mostra os números do NexLead e a lista de usuários, com edição de plano e créditos.
// Usa o cliente "administrador" (chave secreta), que enxerga os dados de todos.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  Crown,
  Globe,
  KeyRound,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { PLANOS, type IdPlano } from "@/config/planos";
import { ehAdmin } from "@/lib/admin";
import { criarClienteAdmin } from "@/lib/supabase/admin";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TabelaUsuarios, type UsuarioAdmin } from "./tabela-usuarios";

export const metadata: Metadata = { title: "Administração — NexLead", robots: { index: false } };

const reais = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// "R$ 97" -> 97
const precoDoPlano = (id: "mensal" | "vitalicio") =>
  Number(PLANOS.find((p) => p.id === id)?.preco.replace(/\D/g, "")) || 0;

function Numero({
  titulo,
  valor,
  detalhe,
  icone: Icone,
}: {
  titulo: string;
  valor: string | number;
  detalhe?: string;
  icone: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icone className="size-4 text-primary" /> {titulo}
      </p>
      <p className="mt-2 text-3xl font-extrabold tracking-tight">{valor}</p>
      {detalhe && <p className="mt-1 text-xs text-muted-foreground">{detalhe}</p>}
    </div>
  );
}

export default async function PaginaAdmin() {
  const supabase = await criarClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");
  // Quem não é administrador vê "página não encontrada" (nem sabe que ela existe).
  if (!ehAdmin(user)) notFound();

  const admin = criarClienteAdmin();
  if (!admin) {
    return (
      <main className="flex flex-col gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight">Administração</h1>
        <section className="flex items-start gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
          <KeyRound className="mt-0.5 size-6 shrink-0 text-amber-400" />
          <div className="text-sm">
            <p className="font-bold">Falta a chave secreta do Supabase</p>
            <p className="mt-1 text-muted-foreground">
              Coloque a <code>SUPABASE_SERVICE_ROLE_KEY</code> no arquivo <code>.env.local</code> e
              reinicie o <code>npm run dev</code>.
            </p>
          </div>
        </section>
      </main>
    );
  }

  // Início do mês atual (para "este mês") e de 7 dias atrás.
  const agora = new Date();
  const inicioDoMes = new Date(agora.getFullYear(), agora.getMonth(), 1).toISOString();
  const seteDiasAtras = agora.getTime() - 7 * 24 * 60 * 60 * 1000;

  // Busca tudo ao mesmo tempo. "head: true" = só conta, sem trazer as linhas.
  const contar = (tabela: string) => admin.from(tabela).select("*", { count: "exact", head: true });
  const [perfis, leads, sitesIA, buscasNoMes, sitesNoMes] = await Promise.all([
    admin
      .from("perfis")
      .select("id, nome, email, plano, creditos_busca, creditos_site, criado_em")
      .order("criado_em", { ascending: false })
      .limit(2000),
    contar("leads"),
    contar("sites").eq("origem", "ia"),
    contar("uso_creditos").eq("tipo", "busca").gte("criado_em", inicioDoMes),
    contar("uso_creditos").eq("tipo", "site").gte("criado_em", inicioDoMes),
  ]);

  if (perfis.error) console.error("[admin] erro ao carregar perfis", perfis.error);
  const usuarios = (perfis.data ?? []) as UsuarioAdmin[];

  const porPlano = (plano: IdPlano) => usuarios.filter((u) => u.plano === plano).length;
  const mensais = porPlano("mensal");
  const vitalicios = porPlano("vitalicio");
  const novos = usuarios.filter((u) => new Date(u.criado_em).getTime() >= seteDiasAtras).length;

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight">
          <ShieldCheck className="size-7 text-primary" /> Administração
        </h1>
        <p className="mt-1 text-muted-foreground">
          Só você vê esta página. Números do NexLead e todos os usuários.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Numero titulo="Usuários" valor={usuarios.length} detalhe={`${novos} novos nos últimos 7 dias`} icone={UserPlus} />
        <Numero
          titulo="Assinantes"
          valor={mensais + vitalicios}
          detalhe={`${mensais} mensal · ${vitalicios} vitalício · ${porPlano("inativo")} sem plano`}
          icone={Crown}
        />
        <Numero
          titulo="Receita mensal estimada"
          valor={reais(mensais * precoDoPlano("mensal"))}
          detalhe={`Vitalícios já pagos: ${reais(vitalicios * precoDoPlano("vitalicio"))}`}
          icone={Wallet}
        />
        <Numero titulo="Buscas este mês" valor={buscasNoMes.count ?? 0} detalhe="Créditos de busca usados" icone={Search} />
        <Numero titulo="Sites com IA este mês" valor={sitesNoMes.count ?? 0} detalhe={`${sitesIA.count ?? 0} no total`} icone={Globe} />
        <Numero titulo="Clientes salvos" valor={leads.count ?? 0} detalhe="Somando todos os usuários" icone={Users} />
      </div>

      <p className="text-xs text-muted-foreground">
        A receita é só uma estimativa (assinantes × preço do plano). Os valores reais vão aparecer no
        Stripe quando os pagamentos estiverem ligados.
      </p>

      <TabelaUsuarios usuarios={usuarios} />
    </main>
  );
}
