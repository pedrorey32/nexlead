// Layout das páginas de autenticação (/entrar, /cadastro, /recuperar-senha,
// /redefinir-senha). A pasta "(auth)" entre parênteses NÃO aparece na URL:
// serve só para agrupar essas páginas com o mesmo visual.
// Em telas grandes: painel escuro da marca (com brilho azul) à esquerda + formulário à direita.
import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/marca/logo";

const VANTAGENS = [
  "Comércios sem site com telefone, endereço e horários",
  "Prévia do site do cliente, criada com IA em 1 minuto",
  "Mensagem pronta para chamar no WhatsApp",
];

export default function LayoutAutenticacao({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Lado esquerdo: só aparece em telas grandes */}
      <aside className="relative hidden overflow-hidden border-r bg-card p-12 lg:flex lg:flex-col lg:justify-between">
        {/* Brilhos azuis suaves + grade sutil ao fundo */}
        <div className="absolute -top-40 -right-40 size-[28rem] rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute -bottom-48 -left-32 size-[28rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

        <Link href="/" className="relative" aria-label="NexLead, página inicial">
          <Logo />
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-extrabold tracking-tight">
            Transforme comércios sem site em{" "}
            <span className="text-primary">clientes</span>.
          </h2>
          <ul className="mt-8 flex flex-col gap-4 text-muted-foreground">
            {VANTAGENS.map((vantagem) => (
              <li key={vantagem} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Check className="size-3.5" />
                </span>
                {vantagem}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-muted-foreground">
          Feito para quem está começando no digital.
        </p>
      </aside>

      {/* Lado direito: o formulário */}
      <main className="flex flex-col items-center justify-center gap-8 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklch,var(--color-primary)_18%,transparent),transparent_60%)] px-4 py-12 lg:bg-none">
        <Link href="/" className="lg:hidden" aria-label="NexLead, página inicial">
          <Logo />
        </Link>
        <div className="w-full max-w-sm [&_[data-slot=card]]:shadow-2xl [&_[data-slot=card]]:shadow-black/30">
          {children}
        </div>
      </main>
    </div>
  );
}
