// Página inicial (rota "/"): página de vendas do NexLead.
// Seções: topo, como funciona, exemplos de sites, nichos, benefícios, preços, dúvidas e chamada final.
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
  ShieldCheck,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Holofote } from "@/components/efeitos/holofote";
import { Revelar } from "@/components/efeitos/revelar";
import { Logo } from "@/components/marca/logo";
import { CalculadoraGanhos } from "@/components/landing/calculadora-ganhos";
import { GaleriaExemplos } from "@/components/landing/galeria-exemplos";
import { PreviaProduto } from "@/components/landing/previa-produto";
import { CartaoPlano } from "@/components/planos/cartao-plano";
import { PLANOS } from "@/config/planos";

const PASSOS = [
  {
    icone: Search,
    titulo: "Busque comércios sem site",
    texto:
      "Escolha um nicho e um bairro. O NexLead mostra só quem ainda não tem site, com telefone, endereço e horários.",
  },
  {
    icone: Wand2,
    titulo: "Gere a prévia do site com IA",
    texto:
      "Com um clique, a inteligência artificial cria uma página que mostra como o site ficaria, com os dados do próprio comércio.",
  },
  {
    icone: Send,
    titulo: "Envie e feche o negócio",
    texto:
      "Mande o link da prévia pelo WhatsApp com uma mensagem pronta. O cliente vê como o site dele ficaria antes de pagar.",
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
    titulo: "Só clientes que precisam de você",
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
    titulo: "Prévia em 1 minuto",
    texto: "A IA monta uma página bonita, que funciona no celular, feita para o nicho do cliente.",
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
      "Não. O NexLead encontra os clientes e a inteligência artificial cria a prévia do site: uma página com os serviços, os horários e o contato do comércio. Você pode editar os textos, as cores e as fotos clicando neles.",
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
      "Cada busca (até 20 comércios analisados) usa 1 crédito de busca, e cada prévia de site gerada usa 1 crédito de site. Os créditos são renovados todo mês junto com o seu plano.",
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
            <a href="#exemplos" className="hover:text-foreground">Exemplos</a>
            <a href="#precos" className="hover:text-foreground">Preços</a>
            <a href="#duvidas" className="hover:text-foreground">Dúvidas</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/entrar">Entrar</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/cadastro">Assinar agora</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ---------- Hero (primeira dobra) ---------- */}
        <section className="relative overflow-hidden">
          {/* Fundo com brilho azul suave + brilho que segue o mouse */}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklch,var(--color-primary)_20%,transparent),transparent_65%)]" />
          <Holofote />
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
            <Revelar className="flex flex-col items-start gap-6">
              <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-sm">
                <Sparkles className="size-3.5" /> Para quem quer começar no digital
              </Badge>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Encontre comércios <span className="texto-gradiente">sem site</span> e
                venda o seu primeiro site hoje
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                O NexLead acha barbearias, padarias, oficinas e outros negócios da sua
                cidade que ainda não têm site, e cria com IA a prévia do site para você
                oferecer a eles.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" asChild className="h-12 px-6 text-base">
                  <a href="#precos">
                    Ver planos <ArrowRight />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-12 px-6 text-base">
                  <a href="#como-funciona">Ver como funciona</a>
                </Button>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {["Dados oficiais do Google Maps", "Prévia do site em 1 minuto", "Tudo em português"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-4 text-success" /> {item}
                  </li>
                ))}
              </ul>
            </Revelar>
            <Revelar atraso={250}>
              <PreviaProduto />
            </Revelar>
          </div>
        </section>

        {/* ---------- Como funciona ---------- */}
        <section id="como-funciona" className="scroll-mt-20 border-y bg-muted/15">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <Revelar className="mx-auto max-w-2xl text-center">
              <p className="font-semibold text-primary">Como funciona</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Do zero ao primeiro cliente em 3 passos
              </h2>
            </Revelar>
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {PASSOS.map((passo, indice) => (
                <li key={passo.titulo}>
                  {/* Aparece em cascata (um depois do outro) e sobe ao passar o mouse */}
                  <Revelar atraso={indice * 150} className="h-full">
                    <div className="group relative h-full rounded-2xl border bg-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10">
                      <span className="absolute top-6 right-6 text-5xl font-extrabold text-muted transition-colors duration-300 group-hover:text-primary/30">
                        {indice + 1}
                      </span>
                      <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                        <passo.icone className="size-6" />
                      </span>
                      <h3 className="mt-5 text-lg font-bold">{passo.titulo}</h3>
                      <p className="mt-2 text-muted-foreground">{passo.texto}</p>
                    </div>
                  </Revelar>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Exemplos de sites gerados ---------- */}
        <section id="exemplos" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <Revelar className="mx-auto max-w-2xl text-center">
            <p className="font-semibold text-primary">Exemplos reais</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Prévias que você vai mostrar
            </h2>
            <p className="mt-3 text-muted-foreground">
              Estas páginas foram criadas pela IA do NexLead em menos de 1 minuto cada. São 4
              estilos de layout, e você escolhe um antes de gerar. Clique para ver cada uma
              funcionando.
            </p>
          </Revelar>
          <Revelar atraso={150} className="mt-12">
            <GaleriaExemplos />
          </Revelar>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Comércios e dados fictícios, criados para demonstração.
          </p>
        </section>

        {/* ---------- Nichos ---------- */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <Revelar className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Clientes em todo nicho, em qualquer cidade
            </h2>
            <p className="mt-3 text-muted-foreground">
              Muitos pequenos negócios ainda dependem só do Instagram ou do boca a boca.
              Cada um deles é uma oportunidade.
            </p>
          </Revelar>
          <Revelar atraso={150}>
            <ul className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-2">
              {NICHOS.map((nicho) => (
                <li
                  key={nicho}
                  className="cursor-default rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary/15 hover:text-primary"
                >
                  {nicho}
                </li>
              ))}
              <li className="rounded-full border border-dashed px-4 py-2 text-sm text-muted-foreground">
                e muitos outros…
              </li>
            </ul>
          </Revelar>
        </section>

        {/* ---------- Benefícios ---------- */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFICIOS.map((beneficio, indice) => (
              <Revelar key={beneficio.titulo} atraso={(indice % 3) * 120}>
                <div className="group flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    <beneficio.icone className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-bold">{beneficio.titulo}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{beneficio.texto}</p>
                  </div>
                </div>
              </Revelar>
            ))}
          </div>
        </section>

        {/* ---------- Calculadora de ganhos ---------- */}
        <section id="calculadora" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6">
          <Revelar className="mx-auto mb-10 max-w-2xl text-center">
            <p className="font-semibold text-primary">Faça as contas</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Quanto você pode ganhar vendendo sites?
            </h2>
            <p className="mt-3 text-muted-foreground">
              Mexa nos controles e veja uma simulação do seu faturamento.
            </p>
          </Revelar>
          <Revelar atraso={150}>
            <CalculadoraGanhos />
          </Revelar>
        </section>

        {/* ---------- Preços ---------- */}
        <section id="precos" className="scroll-mt-20 border-y bg-muted/15">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <Revelar className="mx-auto max-w-2xl text-center">
              <p className="font-semibold text-primary">Preços</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Um site vendido já paga o plano
              </h2>
              <p className="mt-3 text-muted-foreground">
                Escolha o plano ideal para você. Sem taxa de adesão.
              </p>
            </Revelar>
            <div className="mx-auto mt-12 grid max-w-3xl items-start gap-6 md:grid-cols-2">
              {PLANOS.map((plano, indice) => (
                <Revelar key={plano.id} atraso={indice * 150}>
                  <div className="transition-transform duration-300 hover:-translate-y-1.5">
                    <CartaoPlano
                      plano={plano}
                      botao={
                        <Button
                          asChild
                          size="lg"
                          variant={plano.destaque ? "default" : "outline"}
                          className="w-full"
                        >
                          <Link href="/cadastro">Assinar o {plano.nome}</Link>
                        </Button>
                      }
                    />
                  </div>
                </Revelar>
              ))}
            </div>
            <p className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-success" />
              Pagamento seguro. O plano Mensal pode ser cancelado quando quiser.
            </p>
          </div>
        </section>

        {/* ---------- Dúvidas (FAQ) ---------- */}
        <section id="duvidas" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-20 sm:px-6">
          <Revelar>
            <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
              Perguntas frequentes
            </h2>
          </Revelar>
          <div className="mt-10 flex flex-col gap-3">
            {PERGUNTAS.map((item) => (
              <details
                key={item.pergunta}
                className="group rounded-xl border bg-card px-5 py-4 transition-colors duration-200 hover:border-primary/40 open:border-primary/40 open:shadow-sm"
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
          <Revelar className="relative overflow-hidden rounded-3xl border bg-card px-6 py-16 text-center sm:px-12">
            {/* Brilho que "respira" devagar */}
            <div className="absolute -top-32 left-1/2 size-[30rem] -translate-x-1/2 animate-[pulse_6s_ease-in-out_infinite] rounded-full motion-reduce:animate-none bg-primary/25 blur-3xl" />
            <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
              Seu primeiro cliente está a uma busca de distância
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-muted-foreground">
              Assine o NexLead e veja agora quantos comércios do seu bairro ainda não têm
              site.
            </p>
            <Button size="lg" asChild className="relative mt-8 h-12 px-6 text-base">
              <a href="#precos">
                Ver planos <ArrowRight />
              </a>
            </Button>
          </Revelar>
        </section>
      </main>

      {/* ---------- Rodapé ---------- */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <Logo className="text-base" />
          <nav className="flex gap-4">
            <Link href="/termos" className="hover:text-foreground">
              Termos de Uso
            </Link>
            <Link href="/privacidade" className="hover:text-foreground">
              Privacidade
            </Link>
          </nav>
          <p>© {new Date().getFullYear()} NexLead. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
