// Página /entrar (login).
// Lê da URL "voltar" (para onde ir depois do login) e "erro" (ex.: link expirado).
import type { Metadata } from "next";
import { FormularioEntrar } from "./formulario-entrar";
import { caminhoSeguro } from "@/lib/supabase/erros";

export const metadata: Metadata = { title: "Entrar — NexLead" };

export default async function PaginaEntrar({
  searchParams,
}: {
  searchParams: Promise<{ voltar?: string; erro?: string }>;
}) {
  const { voltar, erro } = await searchParams;

  return (
    <FormularioEntrar
      voltar={caminhoSeguro(voltar)}
      linkInvalido={erro === "link-invalido"}
    />
  );
}
