"use client";

// Campos para personalizar as mensagens (nome do comércio, seu nome e nicho)
// + a lista de mensagens já preenchidas.
import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { ListaMensagens } from "@/components/mensagens/lista-mensagens";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { beneficioDoNicho } from "@/lib/mensagens";

export function PersonalizarMensagens({ seuNomeInicial }: { seuNomeInicial: string }) {
  const [comercio, setComercio] = useState("Barbearia do Zé");
  const [seuNome, setSeuNome] = useState(seuNomeInicial);
  const [nicho, setNicho] = useState("Barbearia");

  return (
    <>
      {/* Personalização */}
      <section className="grid gap-4 rounded-2xl border bg-card p-5 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor="msg-comercio">Nome do comércio</Label>
          <Input
            id="msg-comercio"
            value={comercio}
            onChange={(e) => setComercio(e.target.value)}
            maxLength={80}
            placeholder="Ex.: Padaria Pão Quente"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="msg-nome">Seu nome</Label>
          <Input
            id="msg-nome"
            value={seuNome}
            onChange={(e) => setSeuNome(e.target.value)}
            maxLength={40}
            placeholder="Ex.: Pedro"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="msg-nicho">Nicho</Label>
          <Input
            id="msg-nicho"
            value={nicho}
            onChange={(e) => setNicho(e.target.value)}
            maxLength={60}
            placeholder="Ex.: Padaria, Oficina, Clínica..."
          />
        </div>
        <p className="text-xs text-muted-foreground md:col-span-3">
          Para este nicho, as mensagens dizem que o site serve para:{" "}
          <span className="font-medium text-foreground">{beneficioDoNicho(nicho)}</span>.
        </p>
      </section>

      {/* Dica */}
      <div className="flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-400" />
        <p className="text-muted-foreground">
          <strong className="text-foreground">Dica:</strong> mande mensagem em horário comercial,
          de preferência quando o comércio estiver mais tranquilo (veja os horários nos detalhes do cliente).
          Envie uma mensagem por vez, sem textão, e nunca mande para o mesmo número várias vezes
          seguidas: o WhatsApp pode bloquear números que parecem spam.
        </p>
      </div>

      <ListaMensagens comercio={comercio} seuNome={seuNome} nicho={nicho} />
    </>
  );
}
