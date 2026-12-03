"use client";

// Página /cadastro: cria uma conta com nome, e-mail e senha (ou com Google).
// Se a confirmação de e-mail estiver ligada no Supabase, mostramos um aviso
// pedindo para o usuário abrir o link que chegou no e-mail.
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

export default function PaginaCadastro() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [emailEnviadoPara, setEmailEnviadoPara] = useState<string | null>(null);

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);

    const dados = new FormData(evento.currentTarget);
    const nome = String(dados.get("nome")).trim();
    const email = String(dados.get("email")).trim();
    const senha = String(dados.get("senha"));
    const confirmar = String(dados.get("confirmar"));

    if (senha !== confirmar) {
      setErro("As senhas não são iguais.");
      return;
    }

    setCarregando(true);
    const supabase = criarClienteNavegador();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        // O nome vai junto e o gatilho do banco copia para a tabela "perfis".
        data: { nome },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/painel`,
      },
    });

    if (error) {
      setErro(traduzirErro(error.message));
      setCarregando(false);
      return;
    }

    // Sem sessão = o Supabase está esperando a confirmação do e-mail.
    if (!data.session) {
      setEmailEnviadoPara(email);
      setCarregando(false);
      return;
    }

    toast.success("Conta criada! Bem-vindo ao NexLead.");
    router.push("/painel");
    router.refresh();
  }

  // Tela mostrada depois do cadastro, quando falta confirmar o e-mail.
  if (emailEnviadoPara) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-extrabold tracking-tight">Confirme seu e-mail</CardTitle>
          <CardDescription>
            Enviamos um link para <strong>{emailEnviadoPara}</strong>. Abra o
            e-mail e clique no link para ativar sua conta. Confira também a
            caixa de spam.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link href="/entrar">Voltar para o login</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold tracking-tight">Criar conta</CardTitle>
        <CardDescription>
          Comece a encontrar comércios sem site e venda seu primeiro site.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <BotaoGoogle />
        <DivisorOu />
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="nome">Nome</Label>
            <Input id="nome" name="nome" autoComplete="name" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="senha">Senha</Label>
            <Input
              id="senha"
              name="senha"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirmar">Confirmar senha</Label>
            <Input
              id="confirmar"
              name="confirmar"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" className="w-full" disabled={carregando}>
            {carregando ? "Criando conta..." : "Criar conta"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Ao criar a conta, você concorda com os{" "}
            <Link href="/termos" target="_blank" className="underline underline-offset-4 hover:text-foreground">
              Termos de Uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" target="_blank" className="underline underline-offset-4 hover:text-foreground">
              Política de Privacidade
            </Link>
            .
          </p>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Já tem conta?&nbsp;
        <Link href="/entrar" className="font-medium text-foreground underline-offset-4 hover:underline">
          Entrar
        </Link>
      </CardFooter>
    </Card>
  );
}
