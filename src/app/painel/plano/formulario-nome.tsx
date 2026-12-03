"use client";

// Campo para mudar o nome do usuário.
import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { atualizarNome } from "./actions";

export function FormularioNome({ nomeInicial }: { nomeInicial: string }) {
  const [nome, setNome] = useState(nomeInicial);
  const [salvando, setSalvando] = useState(false);

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    const resposta = await atualizarNome(nome);
    setSalvando(false);
    if (!resposta.ok) {
      toast.error(resposta.erro);
      return;
    }
    toast.success("Nome atualizado!");
  }

  const mudou = nome.trim() !== nomeInicial.trim();

  return (
    <form onSubmit={salvar} className="flex flex-col gap-2">
      <Label htmlFor="conta-nome">Nome</Label>
      <div className="flex gap-2">
        <Input
          id="conta-nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          maxLength={60}
          autoComplete="name"
          placeholder="Seu nome"
        />
        <Button type="submit" disabled={salvando || !mudou}>
          {salvando ? <Loader2 className="animate-spin" /> : <Save />}
          Salvar
        </Button>
      </div>
    </form>
  );
}
