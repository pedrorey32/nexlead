// Página /painel/guia/publicar: tutorial "Como colocar o site no ar".
// Ensina o assinante (iniciante) a entregar o site ao cliente:
// hospedar grátis na Netlify, registrar o domínio no Registro.br e ligar os dois.
// Para mudar um texto, edite as listas abaixo.
// (No futuro, a ideia é trocar isso por um botão "Publicar site" no próprio NexLead.)
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Lightbulb, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Como colocar o site no ar — NexLead" };

type Parte = {
  titulo: string;
  resumo: string;
  passos: React.ReactNode[];
  aviso?: React.ReactNode;
};

// Link externo que abre em outra aba.
function LinkFora({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
    >
      {children}
      <ExternalLink className="size-3.5" />
    </a>
  );
}

// Destaque para nomes de botões e textos que a pessoa vai procurar na tela.
function B({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-foreground">{children}</strong>;
}

const PARTES: Parte[] = [
  {
    titulo: "Prepare o arquivo do site",
    resumo: "Deixe o site com fotos e textos finais e baixe o arquivo.",
    passos: [
      <>
        No NexLead, abra o site em <B>Sites gerados</B> e use o <B>Editar site</B> para colocar as
        fotos reais do comércio e ajustar textos e cores. Mostre ao cliente e espere ele aprovar.
      </>,
      <>
        Clique em <B>Baixar site</B>. Vai aparecer um arquivo na sua pasta <B>Downloads</B>, com o
        nome do comércio (ex.: <code>barbearia-navalha-de-ouro.html</code>).
      </>,
      <>
        Crie uma <B>pasta nova</B> (ex.: na Área de Trabalho) com o nome do cliente e coloque o
        arquivo dentro dela.
      </>,
      <>
        Renomeie o arquivo para <code>index.html</code> (clique com o botão direito →{" "}
        <B>Renomear</B>). É esse nome que faz o site abrir sozinho no endereço.
      </>,
    ],
    aviso: (
      <>
        Se o nome do arquivo aparece <B>sem</B> o &quot;.html&quot; no final, o Windows está
        escondendo a extensão. Nesse caso digite só <code>index</code> (senão ele vira
        &quot;index.html.html&quot;).
      </>
    ),
  },
  {
    titulo: "Coloque o site no ar (grátis, na Netlify)",
    resumo: "A Netlify hospeda sites simples de graça e com cadeado de segurança (https).",
    passos: [
      <>
        Acesse <LinkFora href="https://app.netlify.com/signup">app.netlify.com</LinkFora> e crie
        uma conta grátis (pode entrar com o Google). Use <B>uma conta sua</B> para todos os
        clientes.
      </>,
      <>
        No painel, clique em <B>Add new project</B> (ou &quot;Add new site&quot;) →{" "}
        <B>Deploy manually</B>.
      </>,
      <>
        <B>Arraste a pasta</B> que você criou (a que tem o <code>index.html</code>) para o quadro
        tracejado. Em poucos segundos o site está no ar.
      </>,
      <>
        A Netlify dá um endereço provisório, tipo <code>nome-aleatorio.netlify.app</code>. Para
        deixar bonito: <B>Project configuration</B> → <B>Change project name</B> → digite o nome do
        comércio (ex.: <code>barbearia-navalha</code>).
      </>,
      <>
        Abra o endereço no celular e teste: botão do WhatsApp, telefone, mapa e horários.
      </>,
    ],
    aviso: (
      <>
        Os nomes dos botões da Netlify podem mudar um pouco com o tempo, mas o caminho é sempre o
        mesmo: <B>novo projeto → enviar manualmente → arrastar a pasta</B>.
      </>
    ),
  },
  {
    titulo: "Registre o domínio (Registro.br)",
    resumo: "O endereço próprio do cliente, como barbearianavalha.com.br. Cerca de R$ 40 por ano.",
    passos: [
      <>
        Acesse <LinkFora href="https://registro.br">registro.br</LinkFora> e digite o nome desejado
        para ver se está livre (ex.: <code>barbearianavalha.com.br</code>).
      </>,
      <>
        O domínio deve ficar <B>no nome do cliente</B> (CPF ou CNPJ dele), porque o negócio é dele.
        O mais fácil é fazer isso <B>junto com o cliente</B>, na hora da entrega: ele cria a conta
        no Registro.br com os dados dele e paga (Pix, boleto ou cartão).
      </>,
      <>
        Combine com o cliente que a renovação é <B>todo ano</B>. Se não renovar, o site sai do ar
        (anote a data para lembrar ele, isso faz parte da manutenção).
      </>,
    ],
  },
  {
    titulo: "Ligue o domínio ao site",
    resumo: "Faz o endereço do cliente abrir o site que está na Netlify.",
    passos: [
      <>
        Na Netlify, abra o projeto do cliente → <B>Domain management</B> → <B>Add a domain</B> →
        digite o domínio (ex.: <code>barbearianavalha.com.br</code>) e confirme.
      </>,
      <>
        Escolha usar o <B>Netlify DNS</B> (a opção recomendada). A Netlify vai mostrar{" "}
        <B>4 endereços de servidores</B> (parecidos com <code>dns1.p01.nsone.net</code>). Deixe essa
        tela aberta.
      </>,
      <>
        No Registro.br, entre na conta do cliente → clique no domínio → <B>DNS</B> →{" "}
        <B>Alterar servidores DNS</B>. Cole os 4 endereços da Netlify (um em cada campo) e salve.
      </>,
      <>
        Pronto! Pode levar <B>algumas horas</B> (às vezes até 24 h) para o endereço começar a
        funcionar. O cadeado de segurança (https) é criado sozinho pela Netlify.
      </>,
    ],
  },
  {
    titulo: "Atualize o site quando precisar",
    resumo: "O cliente pediu uma mudança? É rápido (e é aqui que entra a manutenção mensal).",
    passos: [
      <>
        Faça a mudança no NexLead (<B>Editar site</B>) e clique em <B>Baixar site</B> de novo.
      </>,
      <>
        Repita a preparação: pasta nova, arquivo renomeado para <code>index.html</code>.
      </>,
      <>
        Na Netlify, abra o projeto do cliente → aba <B>Deploys</B> → arraste a pasta nova para o
        quadro. Em segundos a versão nova está no ar, no mesmo endereço.
      </>,
    ],
  },
];

export default function PaginaPublicarSite() {
  return (
    <main className="flex flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-2 mb-2">
          <Link href="/painel/guia">
            <ArrowLeft /> Como vender sites
          </Link>
        </Button>
        <h1 className="text-3xl font-extrabold tracking-tight">Como colocar o site no ar</h1>
        <p className="mt-1 text-muted-foreground">
          O cliente aprovou? Siga estes passos para entregar o site com o endereço próprio dele. Na
          primeira vez leva uns 30 minutos; depois, uns 10.
        </p>
      </div>

      {/* O que vai precisar */}
      <section className="rounded-2xl border bg-card p-4 text-sm leading-relaxed">
        <p className="font-bold">Você vai precisar de:</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-muted-foreground">
          <li>• O site pronto e aprovado no NexLead.</li>
          <li>• Uma conta grátis na Netlify (a hospedagem, onde o site fica guardado).</li>
          <li>• Um domínio no Registro.br (o endereço, ~R$ 40 por ano, pago pelo cliente).</li>
        </ul>
      </section>

      {/* Partes do tutorial */}
      <ol className="flex flex-col gap-4">
        {PARTES.map((parte, indice) => (
          <li key={parte.titulo} className="rounded-2xl border bg-card p-4 sm:p-5">
            <div className="flex gap-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                {indice + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-bold">{parte.titulo}</h2>
                <p className="text-sm text-muted-foreground">{parte.resumo}</p>

                <ol className="mt-4 flex flex-col gap-2.5 text-sm leading-relaxed text-muted-foreground">
                  {parte.passos.map((passo, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="w-4 shrink-0 font-semibold text-primary">{i + 1}.</span>
                      <span>{passo}</span>
                    </li>
                  ))}
                </ol>

                {parte.aviso && (
                  <div className="mt-4 flex gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-400" />
                    <p className="text-muted-foreground">{parte.aviso}</p>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>

      {/* Dica de cobrança */}
      <section className="flex gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm leading-relaxed">
        <Lightbulb className="mt-0.5 size-5 shrink-0 text-primary" />
        <div>
          <p className="font-bold">Como cobrar por isso</p>
          <p className="mt-1 text-muted-foreground">
            A hospedagem na Netlify é grátis e o domínio é pago pelo cliente, então a{" "}
            <B>manutenção mensal</B> (ex.: R$ 50 a R$ 150) é praticamente lucro: você cuida do site no
            ar, faz pequenas mudanças e lembra a renovação do domínio todo ano.
          </p>
        </div>
      </section>
    </main>
  );
}
