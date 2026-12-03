"use client";

// Formulário para trocar (ou criar) a senha.
// A troca é feita direto no Supabase Auth com a sessão do próprio usuário.
import { useRef, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { traduzirErro } from "@/lib/supabase/erros";

export function FormularioSenha() {
  const formulario = useRef<HTMLFormElement>(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function salvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    const dados = new FormData(evento.currentTarget);
    const senha = String(dados.get("senha"));
    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== String(dados.get("confirmar"))) {
      setErro("As senhas não são iguais.");
      return;
    }

    setSalvando(true);
    const { error } = await criarClienteNavegador().auth.updateUser({ password: senha });
    setSalvando(false);

    if (error) {
      setErro(traduzirErro(error.message));
      return;
    }
    formulario.current?.reset();
    toast.success("Senha salva com sucesso!");
  }

  return (
    <form ref={formulario} onSubmit={salvar} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="conta-senha">Nova senha</Label>
        <Input id="conta-senha" name="senha" type="password" autoComplete="new-password" minLength={6} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="conta-confirmar">Confirmar nova senha</Label>
        <Input
          id="conta-confirmar"
          name="confirmar"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
        />
      </div>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      <Button type="submit" variant="outline" disabled={salvando} className="self-start">
        {salvando ? <Loader2 className="animate-spin" /> : <KeyRound />}
        Salvar senha
      </Button>
    </form>
  );
}
