// Página inicial (rota "/").
// Por enquanto é só uma apresentação simples do NexLead.
// Na Fase 6 do roadmap ela vira a landing page completa de vendas.
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Lista dos benefícios mostrados nos cartões.
const beneficios = [
  {
    titulo: "Encontre leads",
    descricao:
      "Busque comércios locais de qualquer nicho que ainda não têm site.",
  },
  {
    titulo: "Contato na mão",
    descricao: "Telefone, endereço, avaliação e horários em um só lugar.",
  },
  {
    titulo: "Site pronto com IA",
    descricao: "Gere um site em segundos para apresentar ao seu cliente.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-10 px-6 py-16 text-center">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          NexLead
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Encontre comércios locais sem site e ofereça a eles um site criado
          com inteligência artificial.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/cadastro">Criar conta grátis</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/entrar">Entrar</Link>
          </Button>
        </div>
      </div>

      <div className="grid w-full gap-4 sm:grid-cols-3">
        {beneficios.map((item) => (
          <Card key={item.titulo} className="text-left">
            <CardHeader>
              <CardTitle>{item.titulo}</CardTitle>
              <CardDescription>{item.descricao}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </main>
  );
}
