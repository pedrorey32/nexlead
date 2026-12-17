// Página pública /termos: Termos de Uso do NexLead.
// ⚠️ Modelo inicial. Peça para um advogado revisar antes de lançar.
// Os dados da empresa vêm de src/config/empresa.ts.
import type { Metadata } from "next";
import Link from "next/link";
import { DocumentoLegal, Secao } from "@/components/legal/documento-legal";
import { EMPRESA } from "@/config/empresa";

export const metadata: Metadata = {
  title: "Termos de Uso — NexLead",
  description: "Regras para usar o NexLead.",
};

export default function PaginaTermos() {
  return (
    <DocumentoLegal titulo="Termos de Uso">
      <Secao titulo="1. Aceitação">
        <p>
          Estes Termos de Uso regulam o uso do {EMPRESA.nomeFantasia}
          {/* Razão social e CNPJ só aparecem quando preenchidos em src/config/empresa.ts */}
          {EMPRESA.razaoSocial && (
            <>
              , oferecido por <strong>{EMPRESA.razaoSocial}</strong>
              {EMPRESA.documento && <>, inscrita sob o nº {EMPRESA.documento}</>}
            </>
          )}
          . Ao criar
          uma conta ou usar o {EMPRESA.nomeFantasia}, você confirma que leu e concorda com estes
          Termos e com a nossa <Link href="/privacidade" className="text-primary hover:underline">Política de Privacidade</Link>.
          Se não concordar, não use o serviço.
        </p>
      </Secao>

      <Secao titulo="2. O que é o NexLead">
        <p>
          O {EMPRESA.nomeFantasia} é uma ferramenta online que ajuda você a encontrar comércios
          locais que não têm site, organizar seus contatos com eles e gerar prévias de site com
          inteligência artificial para oferecer a esses comércios.
        </p>
        <p>
          O {EMPRESA.nomeFantasia} é uma <strong>ferramenta de apoio</strong>. Não garantimos que
          você vai fechar vendas ou ter qualquer resultado financeiro: isso depende do seu trabalho,
          da sua abordagem e de cada comércio.
        </p>
      </Secao>

      <Secao titulo="3. Sua conta">
        <ul>
          <li>Você precisa ter pelo menos 18 anos e informar dados verdadeiros no cadastro.</li>
          <li>
            Você é responsável por manter sua senha em segredo e por tudo que for feito com a sua
            conta.
          </li>
          <li>
            A conta é pessoal: não é permitido compartilhar o acesso nem revender a sua assinatura.
          </li>
        </ul>
      </Secao>

      <Secao titulo="4. Planos, pagamentos e créditos">
        <ul>
          <li>
            O {EMPRESA.nomeFantasia} não tem plano grátis. Para usar, é preciso contratar um dos
            planos disponíveis na página de preços.
          </li>
          <li>
            <strong>Plano Mensal:</strong> é cobrado todo mês e renovado automaticamente até você
            cancelar. Ao cancelar, você continua com acesso até o fim do período já pago, e não há
            novas cobranças.
          </li>
          <li>
            <strong>Plano Vitalício:</strong> é pago uma única vez e dá acesso ao{" "}
            {EMPRESA.nomeFantasia} enquanto o serviço estiver em funcionamento, com a quantidade de
            créditos mensais descrita no plano.
          </li>
          <li>
            Cada plano tem um <strong>limite de créditos por mês</strong>. Uma busca de clientes (uma
            página com até 20 comércios) usa 1 crédito de busca, e cada prévia de site gerada com IA usa 1
            crédito de site. Os créditos são renovados a cada mês e{" "}
            <strong>não se acumulam</strong> para o mês seguinte.
          </li>
          <li>
            Os pagamentos são processados pela Stripe. Não guardamos os dados do seu cartão.
          </li>
          <li>
            Podemos alterar preços e limites dos planos, com aviso prévio. A mudança não afeta o
            período que você já pagou.
          </li>
        </ul>
      </Secao>

      <Secao titulo="5. Cancelamento e reembolso">
        <p>
          Conforme o Código de Defesa do Consumidor (art. 49), você pode desistir da contratação em
          até <strong>7 dias</strong> a partir do pagamento e receber o valor pago de volta. Basta
          pedir pelo e-mail {EMPRESA.emailContato}.
        </p>
        <p>
          Depois desse prazo, o plano Mensal pode ser cancelado a qualquer momento (sem multa),
          valendo até o fim do período pago. Valores de períodos já iniciados não são devolvidos.
        </p>
      </Secao>

      <Secao titulo="6. Uso permitido">
        <p>Ao usar o {EMPRESA.nomeFantasia}, você se compromete a:</p>
        <ul>
          <li>
            Abordar os comércios de forma respeitosa e individual, sem envio de mensagens em massa
            (spam) nem insistência depois que o comércio pedir para não ser contatado.
          </li>
          <li>
            Respeitar a Lei Geral de Proteção de Dados (LGPD), o Código de Defesa do Consumidor e as
            regras do WhatsApp e de outros aplicativos que você usar para o contato.
          </li>
          <li>
            Não copiar, revender ou distribuir em massa as listas de comércios encontradas no{" "}
            {EMPRESA.nomeFantasia}.
          </li>
          <li>
            Não usar robôs, scripts ou qualquer meio automático para acessar o serviço, e não tentar
            burlar os limites de créditos ou a segurança do sistema.
          </li>
          <li>Não usar o serviço para atividades ilegais, enganosas ou fraudulentas.</li>
        </ul>
        <p>
          Se estas regras forem descumpridas, podemos suspender ou encerrar a conta, sem reembolso
          do período em andamento.
        </p>
      </Secao>

      <Secao titulo="7. Dados do Google Maps">
        <p>
          As informações dos comércios (nome, telefone, endereço, avaliações e horários) vêm do
          Google Maps, por meio da API oficial do Google. Essas informações são públicas, mas podem
          estar incompletas ou desatualizadas, e não temos controle sobre elas.
        </p>
        <p>
          Ao usar o {EMPRESA.nomeFantasia}, você também concorda com os{" "}
          <a
            href="https://maps.google.com/help/terms_maps/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Termos de Serviço Adicionais do Google Maps
          </a>{" "}
          e com a{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Política de Privacidade do Google
          </a>
          .
        </p>
      </Secao>

      <Secao titulo="8. Prévias de site geradas com inteligência artificial">
        <ul>
          <li>
            As prévias são páginas curtas, geradas automaticamente por inteligência artificial, que
            mostram como o site do comércio poderia ficar. Elas podem conter erros.
            Revise todo o conteúdo (textos, preços, horários, contatos) antes de mostrar ou entregar
            a um comércio.
          </li>
          <li>
            Você pode usar, alterar e vender as páginas geradas para os seus clientes. A
            responsabilidade pelo que for entregue e combinado com o cliente é sua.
          </li>
          <li>
            Não use logos, marcas, fotos ou textos de terceiros sem autorização de quem tem os
            direitos sobre eles.
          </li>
        </ul>
      </Secao>

      <Secao titulo="9. Disponibilidade e responsabilidade">
        <p>
          Trabalhamos para manter o {EMPRESA.nomeFantasia} funcionando o tempo todo, mas podem
          acontecer interrupções para manutenção ou por falhas de serviços de terceiros (como
          Google, provedores de hospedagem e de pagamento).
        </p>
        <p>
          Na extensão permitida pela lei, não nos responsabilizamos por vendas não realizadas,
          lucros que você deixou de ganhar ou pelo relacionamento entre você e os comércios que
          você contatar.
        </p>
      </Secao>

      <Secao titulo="10. Encerramento da conta">
        <p>
          Você pode pedir o encerramento da sua conta a qualquer momento pelo e-mail{" "}
          {EMPRESA.emailContato}. Se o {EMPRESA.nomeFantasia} deixar de funcionar, avisaremos os
          usuários com antecedência razoável.
        </p>
      </Secao>

      <Secao titulo="11. Mudanças nestes Termos">
        <p>
          Podemos atualizar estes Termos. Quando a mudança for importante, avisaremos por e-mail ou
          dentro do painel. Continuar usando o serviço depois do aviso significa que você concorda
          com a nova versão.
        </p>
      </Secao>

      <Secao titulo="12. Lei aplicável e foro">
        <p>
          Estes Termos seguem as leis do Brasil. Fica eleito o foro da comarca de {EMPRESA.foro},
          ressalvado o direito do consumidor de propor ação no foro do seu domicílio.
        </p>
      </Secao>

      <Secao titulo="13. Contato">
        <p>
          Dúvidas sobre estes Termos? Fale com a gente pelo e-mail{" "}
          <strong>{EMPRESA.emailContato}</strong>.
        </p>
      </Secao>
    </DocumentoLegal>
  );
}
