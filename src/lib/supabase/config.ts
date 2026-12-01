// Lê o endereço e a chave PÚBLICA do Supabase (vêm do .env.local).
// Essas duas variáveis têm prefixo NEXT_PUBLIC_ porque podem ficar no navegador:
// quem protege os dados é o RLS (regras de segurança do banco), não a chave.
export function pegarConfigSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !chave) {
    throw new Error(
      "Supabase não configurado: preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no arquivo .env.local e reinicie o \"npm run dev\".",
    );
  }

  return { url, chave };
}

// Diz se as variáveis do Supabase já foram preenchidas (sem dar erro).
export function supabaseConfigurado() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
