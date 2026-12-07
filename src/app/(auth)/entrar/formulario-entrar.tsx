"use client";

// Formulário de login com e-mail e senha (e botão do Google).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BotaoGoogle, DivisorOu } from "@/components/auth/botao-google";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { traduzirErro } from "@/lib/supabase/erros";

export function FormularioEntrar({
  voltar,
  linkInvalido,
}: {
  voltar: string;
  linkInvalido: boolean;
}) {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(
    linkInvalido ? "Esse link é inválido ou expirou. Tente novamente." : null,
  );

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setCarregando(true);

    const dados = new FormData(evento.currentTarget);
    const supabase = criarClienteNavegador();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(dados.get("email")),
      password: String(dados.get("senha")),
    });

    if (error) {
      setErro(traduzirErro(error.message));
      setCarregando(false);
      return;
    }

    toast.success("Bem-vindo de volta!");
    router.push(voltar);
    router.refresh(); // atualiza as páginas do servidor com o novo login
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold tracking-tight">Entrar</CardTitle>
        <CardDescription>Acesse sua conta para encontrar clientes.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <BotaoGoogle voltar={voltar} />
        <DivisorOu />
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="senha">Senha</Label>
              <Link
                href="/recuperar-senha"
                className="text-xs text-muted-foreground underline-offset-4 hover:underline"
              >
                Esqueci minha senha
              </Link>
            </div>
            <Input
              id="senha"
              name="senha"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" className="w-full" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Não tem conta?&nbsp;
        <Link href="/cadastro" className="font-medium text-foreground underline-offset-4 hover:underline">
          Criar conta
        </Link>
      </CardFooter>
    </Card>
  );
}
