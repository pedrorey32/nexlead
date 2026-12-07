"use client";

// Janela "Adicionar lead": para cadastrar à mão um comércio que o usuário
// encontrou por fora (indicação, passou na frente, Instagram...).
import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { LeadSalvo } from "@/lib/leads";
import { criarLeadManual } from "./actions";

export function NovoLead({ aoCriar }: { aoCriar: (lead: LeadSalvo) => void }) {
  const [aberto, setAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    setSalvando(true);
    const resposta = await criarLeadManual({
      nome: String(dados.get("nome") ?? ""),
      telefone: String(dados.get("telefone") ?? ""),
      categoria: String(dados.get("categoria") ?? ""),
      endereco: String(dados.get("endereco") ?? ""),
      anotacoes: String(dados.get("anotacoes") ?? ""),
    });
    setSalvando(false);

    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    if (resposta.dados) aoCriar(resposta.dados);
    toast.success("Cliente adicionado!");
    setAberto(false);
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Adicionar cliente
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar cliente</DialogTitle>
          <DialogDescription>
            Cadastre um comércio que você encontrou por fora do NexLead.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="novo-nome">Nome do comércio *</Label>
            <Input id="novo-nome" name="nome" required maxLength={120} placeholder="Ex.: Barbearia do Zé" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="novo-telefone">Telefone / WhatsApp</Label>
              <Input
                id="novo-telefone"
                name="telefone"
                type="tel"
                maxLength={40}
                placeholder="(11) 99999-9999"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="novo-categoria">Nicho</Label>
              <Input id="novo-categoria" name="categoria" maxLength={120} placeholder="Ex.: Barbearia" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="novo-endereco">Endereço</Label>
            <Input id="novo-endereco" name="endereco" maxLength={300} placeholder="Rua, número, bairro" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="novo-anotacoes">Anotações</Label>
            <Textarea
              id="novo-anotacoes"
              name="anotacoes"
              maxLength={5000}
              rows={3}
              placeholder="Ex.: falar com o dono, o Carlos, depois das 14h"
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={salvando}>
              {salvando ? <Loader2 className="animate-spin" /> : <Plus />}
              Adicionar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
