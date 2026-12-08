// Quem é administrador do NexLead.
// Os e-mails ficam na variável secreta ADMIN_EMAILS (no .env.local e na Vercel),
// separados por vírgula. Nunca vão para o navegador nem para o GitHub.
import "server-only";
import type { User } from "@supabase/supabase-js";

// Só confere se o e-mail está na lista. Usado para MOSTRAR o item no menu.
export function emailEhAdmin(email: string | null | undefined) {
  if (!email) return false;
  const lista = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(email.toLowerCase());
}

// Conferência completa (e-mail confirmado + na lista). Usada na página e nas
// ações da Administração, com o usuário vindo de supabase.auth.getUser().
export function ehAdmin(user: User | null | undefined) {
  if (!user?.email_confirmed_at) return false;
  return emailEhAdmin(user.email);
}
