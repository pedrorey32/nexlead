// Tela mostrada no /painel para quem criou a conta mas ainda NÃO assinou.
// O NexLead não tem plano grátis: para usar, é preciso escolher um plano.
// Os botões de pagamento serão ligados ao Stripe na Fase 5.
import { Lock, ShieldCheck } from "lucide-react";
import { BotaoSair } from "@/components/auth/botao-sair";
import { Logo } from "@/components/marca/logo";
import { CartaoPlano } from "@/components/planos/cartao-plano";
import { Button } from "@/components/ui/button";
import { PLANOS } from "@/config/planos";

export function TelaAssinatura({ primeiroNome }: { primeiroNome: string }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Brilho azul no topo */}
      <div className="absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklch,var(--color-primary)_22%,transparent),transparent_70%)]" />

      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <BotaoSair />
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl border bg-card text-primary">
            <Lock className="size-5" />
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {primeiroNome ? `${primeiroNome}, falta só um passo` : "Falta só um passo"}
          </h1>
          <p className="mt-3 text-muted-foreground">
            Sua conta foi criada. Escolha um plano para liberar a busca de clientes e a
            geração de prévias de site com IA.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl items-start gap-6 md:grid-cols-2">
          {PLANOS.map((plano) => (
            <CartaoPlano
              key={plano.id}
              plano={plano}
              botao={
                <>
                  <Button
                    className="w-full"
                    size="lg"
                    variant={plano.destaque ? "default" : "outline"}
                    disabled
                  >
                    Assinar o {plano.nome}
                  </Button>
                  <p className="mt-2 text-center text-xs text-muted-foreground">
                    Pagamento disponível em breve
                  </p>
                </>
              }
            />
          ))}
        </div>

        <p className="mt-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 text-success" />
          Pagamento seguro. O plano Mensal pode ser cancelado quando quiser.
        </p>
      </main>
    </div>
  );
}
