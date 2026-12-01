// Traduz as mensagens de erro do Supabase (que vêm em inglês) para pt-BR.
const TRADUCOES: Record<string, string> = {
  "Invalid login credentials": "E-mail ou senha incorretos.",
  "Email not confirmed":
    "Você ainda não confirmou seu e-mail. Abra o link que enviamos para sua caixa de entrada.",
  "User already registered": "Já existe uma conta com este e-mail.",
  "Password should be at least 6 characters":
    "A senha precisa ter pelo menos 6 caracteres.",
  "Unable to validate email address: invalid format": "E-mail inválido.",
  "New password should be different from the old password.":
    "A nova senha precisa ser diferente da anterior.",
  "Auth session missing!":
    "Sua sessão expirou. Peça um novo link de recuperação de senha.",
};

export function traduzirErro(mensagem: string) {
  if (TRADUCOES[mensagem]) return TRADUCOES[mensagem];
  if (mensagem.toLowerCase().includes("rate limit")) {
    return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
  }
  if (mensagem.toLowerCase().includes("provider is not enabled")) {
    return "O login com Google ainda não foi ativado no Supabase.";
  }
  return "Algo deu errado. Tente novamente em instantes.";
}

// Garante que o "voltar para" é uma página do próprio site
// (evita que alguém use o link para mandar o usuário a um site falso).
export function caminhoSeguro(caminho: string | null | undefined, padrao = "/painel") {
  if (!caminho || !caminho.startsWith("/") || caminho.startsWith("//")) {
    return padrao;
  }
  return caminho;
}
