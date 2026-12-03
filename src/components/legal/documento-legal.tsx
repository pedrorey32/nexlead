// Moldura usada pelas páginas de Termos de Uso e Política de Privacidade:
// cabeçalho com o logo, título, data de atualização e o texto formatado.
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/marca/logo";
import { EMPRESA } from "@/config/empresa";

export function DocumentoLegal({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/">
            <Logo />
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Voltar ao site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{titulo}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Última atualização: {EMPRESA.atualizadoEm}
        </p>
        <div className="mt-10 flex flex-col gap-10">{children}</div>

        <nav className="mt-16 flex flex-wrap gap-4 border-t pt-6 text-sm text-muted-foreground">
          <Link href="/termos" className="hover:text-foreground">
            Termos de Uso
          </Link>
          <Link href="/privacidade" className="hover:text-foreground">
            Política de Privacidade
          </Link>
        </nav>
      </main>
    </div>
  );
}

// Uma seção numerada do documento (ex.: "3. Planos e pagamentos").
export function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-bold">{titulo}</h2>
      <div className="mt-3 flex flex-col gap-3 leading-relaxed text-muted-foreground [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
        {children}
      </div>
    </section>
  );
}
