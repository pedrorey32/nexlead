// Página pública /privacidade: Política de Privacidade (LGPD) do NexLead.
// ⚠️ Modelo inicial. Peça para um advogado revisar antes de lançar.
// Os dados da empresa vêm de src/config/empresa.ts.
import type { Metadata } from "next";
import { DocumentoLegal, Secao } from "@/components/legal/documento-legal";
import { EMPRESA } from "@/config/empresa";

export const metadata: Metadata = {
  title: "Política de Privacidade — NexLead",
  description: "Como o NexLead coleta, usa e protege os seus dados.",
};

export default function PaginaPrivacidade() {
  return (
    <DocumentoLegal titulo="Política de Privacidade">
      <Secao titulo="1. Quem cuida dos seus dados">
        <p>
          Esta Política explica como o {EMPRESA.nomeFantasia}
          {/* Razão social e CNPJ só aparecem quando preenchidos em src/config/empresa.ts */}
          {EMPRESA.razaoSocial && (
            <>
              , oferecido por <strong>{EMPRESA.razaoSocial}</strong>
              {EMPRESA.documento && <> (nº {EMPRESA.documento})</>}
            </>
          )}
          , coleta, usa, compartilha
          e protege os seus dados pessoais, conforme a Lei Geral de Proteção de Dados (Lei nº
          13.709/2018 — LGPD). Somos o <strong>controlador</strong> dos dados da sua conta.
        </p>
      </Secao>

      <Secao titulo="2. Quais dados coletamos">
        <ul>
          <li>
            <strong>Dados de cadastro:</strong> nome, e-mail e senha (guardada de forma
            criptografada; nem nós conseguimos vê-la). Se você entrar com o Google, recebemos do
            Google o seu nome e e-mail.
          </li>
          <li>
            <strong>Dados de pagamento:</strong> o pagamento é feito pela Stripe. Recebemos apenas
            informações como plano contratado, status e datas de pagamento. Não recebemos nem
            guardamos o número do seu cartão.
          </li>
          <li>
            <strong>Dados de uso:</strong> buscas realizadas, créditos usados, clientes que você salvou,
            anotações, etapas do funil, valores informados e sites gerados.
          </li>
          <li>
            <strong>Dados técnicos:</strong> endereço IP, tipo de navegador e dispositivo, e
            registros de acesso, usados para segurança e para o funcionamento do serviço.
          </li>
        </ul>
      </Secao>

      <Secao titulo="3. Para que usamos e com qual base legal">
        <ul>
          <li>
            <strong>Prestar o serviço</strong> (criar sua conta, fazer as buscas, salvar seus clientes,
            gerar sites, controlar créditos): execução do contrato.
          </li>
          <li>
            <strong>Cobrar a assinatura e emitir comprovantes:</strong> execução do contrato e
            cumprimento de obrigação legal.
          </li>
          <li>
            <strong>Segurança e prevenção de fraudes</strong> (como detectar acessos suspeitos):
            legítimo interesse e cumprimento de obrigação legal (Marco Civil da Internet).
          </li>
          <li>
            <strong>Comunicação sobre a sua conta</strong> (avisos importantes, recuperação de
            senha, mudanças nos Termos): execução do contrato.
          </li>
          <li>
            <strong>Melhorar o produto</strong> com estatísticas gerais de uso: legítimo interesse.
          </li>
        </ul>
        <p>Não vendemos os seus dados pessoais.</p>
      </Secao>

      <Secao titulo="4. Dados dos comércios encontrados">
        <p>
          As informações dos comércios mostradas nas buscas (nome, telefone comercial, endereço,
          avaliações e horários) são informações públicas, obtidas pela API oficial do Google Maps.
          Ao salvar um comércio e entrar em contato com ele, <strong>você</strong> passa a ser
          responsável pelo uso que faz desses dados, devendo respeitar a LGPD e abordar o comércio
          de forma respeitosa.
        </p>
        <p>
          Se você representa um comércio e não quer mais ser contatado por meio do{" "}
          {EMPRESA.nomeFantasia}, escreva para {EMPRESA.emailContato}.
        </p>
      </Secao>

      <Secao titulo="5. Com quem compartilhamos">
        <p>
          Para funcionar, o {EMPRESA.nomeFantasia} usa alguns fornecedores, que tratam os dados
          apenas para prestar o serviço para nós:
        </p>
        <ul>
          <li>
            <strong>Supabase:</strong> banco de dados e sistema de login (onde ficam sua conta e
            seus clientes salvos).
          </li>
          <li>
            <strong>Stripe:</strong> processamento dos pagamentos.
          </li>
          <li>
            <strong>Google:</strong> busca de comércios no Google Maps (enviamos o nicho e a cidade
            pesquisados, não os seus dados pessoais) e login com Google, se você escolher essa
            opção.
          </li>
          <li>
            <strong>Anthropic:</strong> inteligência artificial que gera os sites (enviamos os dados
            do comércio, não os seus dados pessoais). Quando você envia o print de um perfil do
            Instagram, a imagem é enviada só para a leitura dos dados e não fica guardada no nosso
            banco.
          </li>
          <li>
            <strong>Vercel:</strong> hospedagem do site e do painel.
          </li>
        </ul>
        <p>
          Alguns desses fornecedores guardam dados em servidores fora do Brasil. Nesses casos, a
          transferência segue as regras da LGPD e os fornecedores adotam medidas de segurança
          adequadas. Também podemos compartilhar dados quando a lei ou uma ordem judicial exigir.
        </p>
      </Secao>

      <Secao titulo="6. Cookies">
        <p>
          Usamos apenas <strong>cookies essenciais</strong>, necessários para manter você
          conectado à sua conta com segurança. Também guardamos no seu navegador algumas
          preferências (como o progresso do guia &quot;Como vender sites&quot;). Não usamos cookies
          de publicidade.
        </p>
      </Secao>

      <Secao titulo="7. Por quanto tempo guardamos">
        <ul>
          <li>Os dados da conta e os seus clientes salvos ficam guardados enquanto a sua conta existir.</li>
          <li>
            Ao excluir a conta, apagamos os seus dados em até 30 dias, exceto o que a lei nos obriga
            a guardar (por exemplo, registros de acesso por 6 meses, pelo Marco Civil da Internet,
            e dados de pagamento pelo prazo exigido pela legislação fiscal).
          </li>
        </ul>
      </Secao>

      <Secao titulo="8. Segurança">
        <p>
          Usamos conexão criptografada (HTTPS), senhas criptografadas e regras no banco de dados
          que garantem que cada usuário só acesse os próprios dados. Nenhum sistema é 100% imune a
          falhas, mas, se houver um incidente que possa trazer risco a você, avisaremos você e a
          Autoridade Nacional de Proteção de Dados (ANPD), como manda a lei.
        </p>
      </Secao>

      <Secao titulo="9. Seus direitos">
        <p>Pela LGPD, você pode a qualquer momento pedir:</p>
        <ul>
          <li>Confirmação de que tratamos seus dados e acesso a eles;</li>
          <li>Correção de dados incompletos ou errados (o nome você também altera em &quot;Meu plano&quot;);</li>
          <li>Anonimização, bloqueio ou eliminação de dados desnecessários;</li>
          <li>Portabilidade dos seus dados (seus clientes podem ser exportados em planilha no painel);</li>
          <li>Eliminação dos seus dados e exclusão da conta;</li>
          <li>Informação sobre com quem compartilhamos seus dados;</li>
          <li>Revogação do consentimento, quando ele for a base do tratamento.</li>
        </ul>
        <p>
          Para exercer qualquer um desses direitos, escreva para{" "}
          <strong>{EMPRESA.emailContato}</strong>. Respondemos em até 15 dias. Você também pode
          reclamar à ANPD.
        </p>
      </Secao>

      <Secao titulo="10. Menores de idade">
        <p>
          O {EMPRESA.nomeFantasia} é destinado a maiores de 18 anos. Não coletamos dados de crianças
          e adolescentes de forma intencional.
        </p>
      </Secao>

      <Secao titulo="11. Mudanças nesta Política">
        <p>
          Podemos atualizar esta Política. Quando a mudança for importante, avisaremos por e-mail ou
          dentro do painel. A data da última atualização fica sempre no topo desta página.
        </p>
      </Secao>

      <Secao titulo="12. Contato e encarregado de dados">
        <p>
          Dúvidas sobre privacidade ou pedidos relacionados aos seus dados: fale com o nosso
          encarregado de dados pelo e-mail <strong>{EMPRESA.emailContato}</strong>.
        </p>
      </Secao>
    </DocumentoLegal>
  );
}
