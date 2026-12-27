import { LegalPage, Provider } from "@/components/marketing/legal";

export const metadata = { title: "Política de privacidade" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Política de privacidade" updated="27 de dezembro de 2026">
      <h2>1. Responsável pelo tratamento</h2>
      <Provider />
      <h2>2. Que dados tratamos e porquê</h2>
      <ul>
        <li><strong>Conta:</strong> nome, email, palavra-passe (guardada de forma irreversível) e profissão pretendida. São necessários para executar o contrato contigo.</li>
        <li><strong>Conteúdo:</strong> currículos, respostas a entrevistas, anúncios que colas e avaliações. São necessários para prestar o serviço.</li>
        <li><strong>Pagamentos:</strong> estado da subscrição e identificador de cliente. Os dados do cartão são tratados pela Stripe e nunca passam pelos nossos servidores.</li>
        <li><strong>Segurança:</strong> endereço IP nas tentativas de entrada, registo e recuperação de conta, para impedir abusos. Baseia-se no nosso interesse legítimo em proteger o serviço.</li>
      </ul>
      <p>Não incluas no currículo dados sensíveis, como informação de saúde, religião ou filiação sindical. Não são precisos para o serviço.</p>
      <h2>3. Inteligência artificial</h2>
      <p>Quando usas o simulador, enviamos à Anthropic a função, o nível, o anúncio e as respostas que escreves. Quando pedes uma análise, enviamos o conteúdo do CV sem a secção de nome e contactos. A Anthropic pode conservar os pedidos por um período limitado, por razões de segurança. As avaliações servem apenas para te ajudar a treinar e não têm efeitos jurídicos.</p>
      <h2>4. Com quem partilhamos</h2>
      <p>Só com quem nos ajuda a prestar o serviço: alojamento e base de dados, envio de email, Stripe (pagamentos) e Anthropic (inteligência artificial). Alguns tratam dados fora do Espaço Económico Europeu, com as garantias exigidas pelo RGPD. Não vendemos dados.</p>
      <h2>5. Durante quanto tempo</h2>
      <p>Enquanto tiveres conta. Quando a eliminas, os teus dados são apagados da base de dados de imediato e desaparecem das cópias de segurança à medida que estas são substituídas. Os documentos de faturação são conservados pelo prazo que a lei fiscal exige.</p>
      <h2>6. Os teus direitos</h2>
      <p>Podes consultar, corrigir, descarregar e apagar os teus dados nas definições da conta. Podes ainda pedir a limitação do tratamento ou opor-te a ele, através do nosso contacto, e apresentar queixa à <a href="https://www.cnpd.pt">Comissão Nacional de Proteção de Dados</a>.</p>
      <h2>7. Cookies</h2>
      <p>Usamos um único cookie, necessário para manteres a sessão iniciada. Não usamos cookies de publicidade nem de análise.</p>
    </LegalPage>
  );
}
