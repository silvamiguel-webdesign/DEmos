import Link from "next/link";
import { LegalPage, Provider } from "@/components/marketing/legal";
import { formatPrice, PLANS } from "@/config/plans";

export const metadata = { title: "Termos e condições" };

export default function TermsPage() {
  return (
    <LegalPage title="Termos e condições" updated="27 de dezembro de 2026">
      <h2>1. Quem presta o serviço</h2>
      <Provider />
      <h2>2. O serviço</h2>
      <p>A CareerUp permite criar currículos, treinar entrevistas de emprego e analisar currículos com apoio de inteligência artificial. Não somos uma agência de emprego e não garantimos a obtenção de emprego.</p>
      <h2>3. Conta</h2>
      <ul>
        <li>Tens de ter pelo menos 16 anos e dar informação verdadeira.</li>
        <li>És responsável por manter a palavra-passe em segredo.</li>
        <li>Podemos suspender contas usadas para fins ilegais, para prejudicar o serviço ou para contornar os limites dos planos.</li>
      </ul>
      <h2>4. Planos e preços</h2>
      <p>O plano Gratuito não tem custos. O Premium custa {formatPrice(PLANS.premium.priceCents)} por mês e o Pro {formatPrice(PLANS.pro.priceCents)} por mês. Os preços incluem IVA, quando aplicável. O que cada plano inclui está descrito na <Link href="/#planos">página de planos</Link>.</p>
      <p>A subscrição renova-se todos os meses até ser cancelada. Se mudarmos o preço, avisamos por email com pelo menos 30 dias de antecedência, e podes cancelar antes de o novo preço se aplicar.</p>
      <h2>5. Cancelamento e direito de livre resolução</h2>
      <p>Podes cancelar a qualquer momento na área de subscrição. Manténs o acesso até ao fim do período pago.</p>
      <p>Se fores consumidor, podes também desistir do contrato nos 14 dias seguintes à subscrição, sem indicar motivo, através do nosso contacto. Se já tiveres usado o serviço nesse período, podemos descontar o valor proporcional ao que foi prestado.</p>
      <h2>6. Inteligência artificial</h2>
      <p>As perguntas, avaliações e sugestões são geradas automaticamente e podem ter erros. Confirma sempre o conteúdo antes de o usares numa candidatura.</p>
      <h2>7. O teu conteúdo</h2>
      <p>O que escreves continua a ser teu. Só o usamos para te prestar o serviço.</p>
      <h2>8. Responsabilidade</h2>
      <p>Fazemos o possível para manter o serviço disponível e seguro, mas podem ocorrer interrupções. Nada nestes termos limita os direitos que a lei dá aos consumidores.</p>
      <h2>9. Reclamações e lei aplicável</h2>
      <p>Aplica-se a lei portuguesa. Podes reclamar através do nosso contacto ou do <a href="https://www.livroreclamacoes.pt/inicio">Livro de Reclamações eletrónico</a>. Os consumidores podem ainda recorrer a uma entidade de resolução alternativa de litígios. A lista está no <a href="https://www.consumidor.gov.pt">Portal do Consumidor</a>.</p>
    </LegalPage>
  );
}
