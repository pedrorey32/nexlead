// Página /painel/mensagens: biblioteca de mensagens prontas de abordagem.
import type { Metadata } from "next";
import { primeiroNomeDoUsuario } from "@/lib/perfil";
import { PersonalizarMensagens } from "./personalizar-mensagens";

export const metadata: Metadata = { title: "Mensagens prontas — NexLead" };

export default async function PaginaMensagens() {
  const seuNome = await primeiroNomeDoUsuario();

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Mensagens prontas</h1>
        <p className="mt-1 text-muted-foreground">
          Textos testados para cada momento da conversa. Escolha, copie e envie no WhatsApp.
        </p>
      </div>
      <PersonalizarMensagens seuNomeInicial={seuNome} />
    </main>
  );
}
