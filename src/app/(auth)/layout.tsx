// Layout das páginas de autenticação (/entrar, /cadastro, /recuperar-senha,
// /redefinir-senha). A pasta "(auth)" entre parênteses NÃO aparece na URL:
// serve só para agrupar essas páginas com o mesmo visual centralizado.
import Link from "next/link";

export default function LayoutAutenticacao({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-muted/40 px-4 py-12">
      <Link href="/" className="text-2xl font-bold tracking-tight">
        NexLead
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
