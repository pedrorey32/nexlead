// Quem é administrador do NexLead.
// Os e-mails ficam na variável secreta ADMIN_EMAILS (no .env.local e na Vercel),
// separados por vírgula. Nunca vão para o navegador nem para o GitHub.
import "server-only";
import type { User } from "@supabase/supabase-js";

export function ehAdmin(user: User | null | undefined) {
  if (!user?.email || !user.email_confirmed_at) return false;
  const lista = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(user.email.toLowerCase());
}
