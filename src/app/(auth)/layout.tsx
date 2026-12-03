// Layout das páginas de autenticação (/entrar, /cadastro, /recuperar-senha,
// /redefinir-senha). A pasta "(auth)" entre parênteses NÃO aparece na URL:
// serve só para agrupar essas páginas com o mesmo visual.
// Em telas grandes: painel roxo da marca à esquerda + formulário à direita.
import Link from "next/link";
import { Check } from "lucide-react";
import { Logo, SimboloNexLead } from "@/components/marca/logo";

const VANTAGENS = [
  "Comércios sem site com telefone, endereço e horários",
  "Site profissional gerado com IA em minutos",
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
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -top-32 -right-32 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 size-96 rounded-full bg-black/10 blur-3xl" />

        <Link href="/" className="relative inline-flex items-center gap-2 text-xl font-extrabold">
          <SimboloNexLead invertido />
          NexLead
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-extrabold tracking-tight">
            Transforme comércios sem site em clientes.
          </h2>
          <ul className="mt-8 flex flex-col gap-4 text-primary-foreground/90">
            {VANTAGENS.map((vantagem) => (
              <li key={vantagem} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <Check className="size-3.5" />
                </span>
                {vantagem}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-primary-foreground/70">
          Feito para quem está começando no digital.
        </p>
      </aside>

      {/* Lado direito: o formulário */}
      <main className="flex flex-col items-center justify-center gap-8 bg-[radial-gradient(ellipse_at_top,var(--color-accent),transparent_55%)] px-4 py-12 lg:bg-none">
        <Link href="/" className="lg:hidden" aria-label="NexLead, página inicial">
          <Logo />
        </Link>
        <div className="w-full max-w-sm [&_[data-slot=card]]:shadow-lg [&_[data-slot=card]]:shadow-primary/5">
          {children}
        </div>
      </main>
    </div>
  );
}
