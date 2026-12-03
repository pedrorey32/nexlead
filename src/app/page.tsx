// Página inicial (rota "/"): página de vendas do NexLead.
// Seções: topo, como funciona, nichos, benefícios, preços, dúvidas e chamada final.
// Os preços vêm de src/config/planos.ts.
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  MessageCircle,
  MousePointerClick,
  Phone,
  Search,
  Send,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/marca/logo";
import { PreviaProduto } from "@/components/landing/previa-produto";
import { PLANOS } from "@/config/planos";
import { cn } from "@/lib/utils";

const PASSOS = [
  {
    icone: Search,
    titulo: "Busque comércios sem site",
    texto:
      "Escolha um nicho e um bairro. O NexLead mostra só quem ainda não tem site, com telefone, endereço e horários.",
  },
  {
    icone: Wand2,
    titulo: "Gere o site com IA",
    texto:
      "Com um clique, a inteligência artificial cria um site profissional usando os dados do próprio comércio.",
  },
  {
    icone: Send,
    titulo: "Envie e feche o negócio",
    texto:
      "Mande o link do site pelo WhatsApp com uma mensagem pronta. O cliente vê o site dele antes de pagar.",
  },
];

const NICHOS = [
  "Barbearias",
  "Salões de beleza",
  "Pizzarias",
  "Padarias",
  "Oficinas mecânicas",
  "Pet shops",
  "Academias",
  "Clínicas de estética",
  "Dentistas",
  "Lava-rápidos",
  "Hamburguerias",
  "Floriculturas",
  "Assistências técnicas",
  "Restaurantes",
];

const BENEFICIOS = [
  {
    icone: Target,
    titulo: "Só leads que precisam de você",
    texto: "Filtramos quem já tem site. Quem só tem Instagram ou iFood também aparece.",
  },
  {
    icone: Phone,
    titulo: "Contato na mão",
    texto: "Telefone, botão de WhatsApp para celulares, endereço e link do Google Maps.",
  },
  {
    icone: Clock,
    titulo: "Aborde na hora certa",
    texto: "Veja os horários de funcionamento e se o comércio está aberto agora.",
  },
  {
    icone: Sparkles,
    titulo: "Site pronto em minutos",
    texto: "A IA monta um site bonito, rápido e responsivo, feito para o nicho do cliente.",
  },
  {
    icone: MessageCircle,
    titulo: "Mensagem que abre portas",
    texto: "Textos de abordagem prontos para você não travar na hora de chamar o cliente.",
  },
  {
    icone: MousePointerClick,
    titulo: "Feito para iniciantes",
    texto: "Sem programação, sem complicação. Tudo em português e passo a passo.",
  },
];

const PERGUNTAS = [
  {
    pergunta: "Preciso saber programar?",
    resposta:
      "Não. O NexLead encontra os clientes e a inteligência artificial cria o site. Você só precisa entrar em contato e negociar.",
  },
  {
    pergunta: "De onde vêm os dados dos comércios?",
    resposta:
      "Das informações públicas do Google Maps, através da API oficial do Google. Por isso os dados são confiáveis e atualizados.",
  },
  {
    pergunta: "Quanto posso cobrar por um site?",
    resposta:
      "Depende da sua região e do nicho, mas pequenos negócios costumam pagar algumas centenas de reais por um site simples, e muitos aceitam uma mensalidade para manutenção.",
  },
  {
    pergunta: "O que é um crédito?",
    resposta:
      "Cada busca (até 20 comércios analisados) usa 1 crédito de busca, e cada site gerado usa 1 crédito de site. Os créditos são renovados todo mês nos planos pagos.",
  },
  {
    pergunta: "Posso cancelar quando quiser?",
    resposta:
      "Sim. O plano Mensal pode ser cancelado a qualquer momento, sem multa. O Vitalício é um pagamento único.",
  },
];

export default function PaginaInicial() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* ---------- Topo fixo ---------- */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="NexLead, página inicial">
            <Logo />
          </Link>
          <nav className="hidden gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#como-funciona" className="hover:text-foreground">Como funciona</a>
            <a href="#precos" className="hover:text-foreground">Preços</a>
            <a href="#duvidas" className="hover:text-foreground">Dúvidas</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/entrar">Entrar</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/cadastro">Começar grátis</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ---------- Hero (primeira dobra) ---------- */}
        <section className="relative overflow-hidden">
          {/* Fundo com brilho roxo suave */}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,var(--color-accent),transparent_60%)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
            <div className="flex flex-col items-start gap-6">
              <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-sm">
                <Sparkles className="size-3.5" /> Para quem quer começar no digital
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Encontre comércios <span className="text-primary">sem site</span> e
                venda o seu primeiro site hoje
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                O NexLead acha barbearias, padarias, oficinas e outros negócios da sua
                cidade que ainda não têm site, e cria um site com IA para você
                oferecer a eles.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" asChild className="h-12 px-6 text-base">
                  <Link href="/cadastro">
                    Criar conta grátis <ArrowRight />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-12 px-6 text-base">
                  <a href="#como-funciona">Ver como funciona</a>
                </Button>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {["5 buscas grátis", "Sem cartão de crédito", "Tudo em português"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-4 text-success" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <PreviaProduto />
          </div>
        </section>

        {/* ---------- Como funciona ---------- */}
        <section id="como-funciona" className="scroll-mt-20 border-y bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-semibold text-primary">Como funciona</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Do zero ao primeiro cliente em 3 passos
              </h2>
            </div>
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {PASSOS.map((passo, indice) => (
                <li key={passo.titulo} className="relative rounded-2xl border bg-card p-6">
                  <span className="absolute top-6 right-6 text-5xl font-extrabold text-muted">
                    {indice + 1}
                  </span>
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <passo.icone className="size-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{passo.titulo}</h3>
                  <p className="mt-2 text-muted-foreground">{passo.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Nichos ---------- */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Clientes em todo nicho, em qualquer cidade
            </h2>
            <p className="mt-3 text-muted-foreground">
              Muitos pequenos negócios ainda dependem só do Instagram ou do boca a boca.
              Cada um deles é uma oportunidade.
            </p>
          </div>
          <ul className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-2">
            {NICHOS.map((nicho) => (
              <li
                key={nicho}
                className="rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm"
              >
                {nicho}
              </li>
            ))}
            <li className="rounded-full border border-dashed px-4 py-2 text-sm text-muted-foreground">
              e muitos outros…
            </li>
          </ul>
        </section>

        {/* ---------- Benefícios ---------- */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFICIOS.map((beneficio) => (
              <div key={beneficio.titulo} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                  <beneficio.icone className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold">{beneficio.titulo}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{beneficio.texto}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Preços ---------- */}
        <section id="precos" className="scroll-mt-20 border-y bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-semibold text-primary">Preços</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Um site vendido já paga o plano
              </h2>
              <p className="mt-3 text-muted-foreground">
                Comece grátis. Escolha um plano quando estiver pronto para escalar.
              </p>
            </div>
            <div className="mt-12 grid items-start gap-6 lg:grid-cols-3">
              {PLANOS.map((plano) => (
                <div
                  key={plano.id}
                  className={cn(
                    "relative flex flex-col rounded-2xl border bg-card p-6",
                    plano.destaque && "border-primary shadow-xl shadow-primary/10 lg:-mt-4 lg:pb-10",
                  )}
                >
                  {plano.destaque && (
                    <Badge className="absolute -top-3 left-6">Mais popular</Badge>
                  )}
                  <h3 className="text-lg font-bold">{plano.nome}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{plano.descricao}</p>
                  <p className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight">{plano.preco}</span>
                    <span className="text-sm text-muted-foreground">{plano.periodo}</span>
                  </p>
                  <Button
                    asChild
                    variant={plano.destaque ? "default" : "outline"}
                    className="mt-6 w-full"
                  >
                    <Link href="/cadastro">
                      {plano.id === "gratis" ? "Começar grátis" : `Quero o ${plano.nome}`}
                    </Link>
                  </Button>
                  <ul className="mt-6 flex flex-col gap-3 text-sm">
                    {plano.recursos.map((recurso) => (
                      <li key={recurso} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" />
                        {recurso}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Dúvidas (FAQ) ---------- */}
        <section id="duvidas" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-20 sm:px-6">
          <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
            Perguntas frequentes
          </h2>
          <div className="mt-10 flex flex-col gap-3">
            {PERGUNTAS.map((item) => (
              <details
                key={item.pergunta}
                className="group rounded-xl border bg-card px-5 py-4 open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {item.pergunta}
                  <span className="text-xl text-primary transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-muted-foreground">{item.resposta}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- Chamada final ---------- */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
            <div className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-24 -left-24 size-72 rounded-full bg-white/10 blur-2xl" />
            <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
              Seu primeiro cliente está a uma busca de distância
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-primary-foreground/80">
              Crie sua conta grátis e veja agora quantos comércios do seu bairro ainda
              não têm site.
            </p>
            <Button
              size="lg"
              variant="secondary"
              asChild
              className="relative mt-8 h-12 px-6 text-base"
            >
              <Link href="/cadastro">
                Começar grátis <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* ---------- Rodapé ---------- */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <Logo className="text-base" />
          <p>© {new Date().getFullYear()} NexLead. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
