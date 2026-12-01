// Layout da área logada: o menu do topo aparece em todas as páginas do /painel.
import Link from "next/link";
import { BotaoSair } from "@/components/auth/botao-sair";

const LINKS_DO_MENU = [
  { href: "/painel", texto: "Início" },
  { href: "/painel/buscar", texto: "Buscar leads" },
];

export default function LayoutPainel({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/painel" className="text-xl font-bold tracking-tight">
              NexLead
            </Link>
            <nav className="flex gap-4 text-sm text-muted-foreground">
              {LINKS_DO_MENU.map((link) => (
                <Link key={link.href} href={link.href} className="hover:text-foreground">
                  {link.texto}
                </Link>
              ))}
            </nav>
          </div>
          <BotaoSair />
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}
