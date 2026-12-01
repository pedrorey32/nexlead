// Rota de retorno do login: o Supabase manda o usuário para cá depois de
// - entrar com o Google;
// - clicar no link de confirmação de e-mail;
// - clicar no link de recuperação de senha.
// Aqui trocamos o "código" do link por uma sessão (login) e redirecionamos.
import { NextResponse, type NextRequest } from "next/server";
import { criarClienteServidor } from "@/lib/supabase/server";
import { caminhoSeguro } from "@/lib/supabase/erros";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const codigo = searchParams.get("code");
  const proximo = caminhoSeguro(searchParams.get("next"));

  if (codigo) {
    const supabase = await criarClienteServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) {
      return NextResponse.redirect(`${origin}${proximo}`);
    }
  }

  // Link inválido ou expirado.
  return NextResponse.redirect(`${origin}/entrar?erro=link-invalido`);
}
