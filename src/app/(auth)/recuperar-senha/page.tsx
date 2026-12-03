"use client";

// Página /recuperar-senha: o usuário informa o e-mail e recebe um link.
// O link leva para /auth/callback, que faz o login e abre /redefinir-senha.
import Link from "next/link";
import { useState } from "react";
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
import { criarClienteNavegador } from "@/lib/supabase/client";
import { traduzirErro } from "@/lib/supabase/erros";

export default function PaginaRecuperarSenha() {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setCarregando(true);

    const email = String(new FormData(evento.currentTarget).get("email")).trim();
    const supabase = criarClienteNavegador();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/redefinir-senha`,
    });

    setCarregando(false);
    if (error) {
      setErro(traduzirErro(error.message));
      return;
    }
    // Por segurança, mostramos a mesma mensagem mesmo se o e-mail não existir.
    setEnviado(true);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl font-extrabold tracking-tight">Recuperar senha</CardTitle>
        <CardDescription>
          {enviado
            ? "Se existir uma conta com esse e-mail, você vai receber um link para criar uma nova senha. Confira também a caixa de spam."
            : "Digite seu e-mail e enviaremos um link para você criar uma nova senha."}
        </CardDescription>
      </CardHeader>
      {!enviado && (
        <CardContent>
          <form onSubmit={enviar} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
            {erro && <p className="text-sm text-destructive">{erro}</p>}
            <Button type="submit" className="w-full" disabled={carregando}>
              {carregando ? "Enviando..." : "Enviar link"}
            </Button>
          </form>
        </CardContent>
      )}
      <CardFooter className="justify-center text-sm">
        <Link href="/entrar" className="text-muted-foreground underline-offset-4 hover:underline">
          Voltar para o login
        </Link>
      </CardFooter>
    </Card>
  );
}
