import Image from "next/image";
import type { ReactNode } from "react";
import { TemplateGallery } from "@/components/marketing/template-gallery";
import { PlanCards } from "@/components/plan-cards";
import { ButtonLink } from "@/components/ui/button";
import { Alert, Badge, List } from "@/components/ui/display";
import { features } from "@/config/env";
import { PLANS } from "@/config/plans";
import { CATEGORIES } from "@/modules/resources/schema";
import { ROADMAP } from "@/config/roadmap";

const BENEFITS = [
  ["O CV formata-se sozinho", "Escreves o conteúdo e o documento fica alinhado, com as quebras de página no sítio certo. O que vês no ecrã é o PDF que envias."],
  ["Treinas com perguntas para a tua profissão", "Podes colar o anúncio a que te vais candidatar. As perguntas partem dos requisitos que lá estão."],
  ["Sabes o que corrigir primeiro", "Cada resposta tem uma nota, o que resultou, o que falta e um exemplo mais forte feito a partir do que escreveste."],
  ["Os dados são teus", "Descarregas tudo num ficheiro ou apagas a conta quando quiseres, sem pedir a ninguém."],
] as const;

const FAQ: [string, string][] = [
  ["Preciso de cartão para começar?", "Não. O plano Gratuito não pede dados de pagamento e não tem data de fim. Inclui um CV, no modelo Essencial, com exportação em PDF."],
  ["Posso cancelar quando quiser?", "Sim, na área de subscrição. Manténs o acesso até ao fim do período que já pagaste e não há mais cobranças."],
  ["O que acontece aos meus CVs se deixar de pagar?", "Continuam guardados. Podes editá-los e exportá-los no modelo Essencial. Só não consegues criar novos acima do limite do plano Gratuito."],
  ["Como funciona a simulação de entrevista?", "Indicas a função e o nível, e podes colar o anúncio. Respondes por escrito a cinco perguntas, ao teu ritmo. No fim recebes a avaliação de cada resposta."],
  ["A avaliação é feita por uma pessoa?", "Não, é feita por inteligência artificial e pode ter erros. Serve para treinar, não para prever o resultado de uma entrevista."],
  ["Os meus dados são usados para quê?", "Para prestar o serviço. Na análise de CV, o teu nome e contactos são retirados antes de o texto ser enviado para a inteligência artificial. A política de privacidade explica tudo."],
];

function Section({ id, title, intro, tone = "white", children }: { id?: string; title: string; intro?: string; tone?: "white" | "surface"; children: ReactNode }) {
  return (
    <section id={id} className={tone === "surface" ? "bg-surface" : "bg-white"}>
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
        <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">{title}</h2>
        {intro ? <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p> : null}
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}

/** Três momentos do percurso, em degraus: a mesma ideia do logótipo. */
function HeroSteps() {
  return (
    <figure className="mt-14 lg:mt-6">
      <div className="grid gap-4 md:grid-cols-3 md:items-end md:gap-5">
        <div className="relative h-56 overflow-hidden rounded-t-panel bg-white max-md:rounded-panel md:h-60">
          <Image src="/modelos/essencial.png" alt="Topo de um CV de exemplo no modelo Essencial" fill priority sizes="(min-width: 768px) 360px, 100vw" className="object-cover object-top" />
        </div>
        <div className="flex flex-col rounded-t-panel bg-white p-5 text-ink max-md:rounded-panel md:h-80">
          <p className="text-sm text-muted">Pergunta 2 de 5</p>
          <p className="mt-2 text-lg leading-snug font-bold text-navy">Conte-me uma situação em que teve de resolver um atraso numa entrega.</p>
          <p className="mt-4 rounded-control border border-line p-3 text-sm text-muted">Um camião avariou de manhã. Liguei aos clientes afetados, reorganizei as rotas e entregámos tudo no próprio dia.</p>
        </div>
        <div className="flex flex-col rounded-t-panel bg-white p-5 text-ink max-md:rounded-panel md:h-100">
          <p className="text-navy"><span className="text-5xl font-bold tracking-tight">7</span><span className="text-muted"> /10</span></p>
          <p className="mt-4 font-bold text-navy">O que resultou</p>
          <List className="mt-1.5 text-sm" items={["Agiste depressa e falaste com os clientes", "Explicas o resultado"]} />
          <p className="mt-4 font-bold text-navy">O que melhorar</p>
          <List className="mt-1.5 text-sm" items={["Diz quantas entregas estavam em causa", "Conta o que mudaste para não se repetir"]} />
        </div>
      </div>
      <figcaption className="border-t border-white/15 py-4 text-sm text-white/65">Exemplo ilustrativo: criar o CV, responder a uma pergunta, receber a avaliação.</figcaption>
    </figure>
  );
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const { conta } = await searchParams;
  const ai = features.ai();
  const billing = features.billing();
  return (
    <>
      <section className="on-navy overflow-hidden bg-navy text-white">
        <div className="mx-auto max-w-6xl px-5 pt-14 sm:pt-20">
          {conta === "eliminada" ? <div className="mb-8"><Alert tone="good">A tua conta e os teus dados foram eliminados.</Alert></div> : null}
          <h1 className="max-w-3xl text-4xl leading-[1.08] font-bold text-white sm:text-6xl">Chega à entrevista com o trabalho de casa feito.</h1>
          <p className="mt-6 max-w-xl text-lg text-white/80">Cria um CV que se lê bem, treina entrevistas para a profissão que procuras e percebe o que melhorar em cada resposta.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/registar">Começar gratuitamente</ButtonLink>
            <ButtonLink href="#planos" variant="onNavy">Ver planos</ButtonLink>
          </div>
          <HeroSteps />
        </div>
      </section>

      <Section id="funcionalidades" tone="surface" title="Um CV pronto a enviar, sem lutar com o Word" intro="Preenches um formulário e escolhes o modelo. Mudar de modelo não obriga a reescrever nada.">
        <TemplateGallery />
      </Section>

      <Section title="Treina antes de ser a sério">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="flex flex-wrap items-center gap-3"><h3 className="text-2xl font-bold">Simulador de entrevistas</h3>{ai ? null : <Badge tone="warn">Brevemente</Badge>}</div>
            <p className="mt-3 text-muted">Incluído no Premium e no Pro.</p>
            <ol className="mt-6 divide-y divide-line border-y border-line">
              {["Indicas a função, o nível e, se quiseres, o anúncio.", "Respondes por escrito a cinco perguntas. Podes parar e continuar depois.", "Recebes uma nota por resposta e sabes o que treinar primeiro."].map((t, i) => (
                <li key={t} className="flex gap-5 py-4"><span className="text-2xl leading-none font-bold text-electric">{i + 1}</span><span>{t}</span></li>
              ))}
            </ol>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-3"><h3 className="text-2xl font-bold">Análise avançada de CV</h3>{ai ? null : <Badge tone="warn">Brevemente</Badge>}</div>
            <p className="mt-3 text-muted">Incluída no Pro.</p>
            <p className="mt-6">Compara o teu CV com a função que procuras e devolve:</p>
            <List className="mt-3" items={["uma nota de adequação", "os problemas, do mais importante para o menos importante", "termos habituais na função que não aparecem no CV", "frases tuas reescritas, sem inventar resultados"]} />
          </div>
        </div>
      </Section>

      <Section tone="surface" title="Cartas, emails e guias prontos a adaptar" intro="Preenches os espaços com os teus dados e copias o texto final. Alguns recursos são gratuitos; a biblioteca completa faz parte do Premium.">
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(CATEGORIES).map((c) => <div key={c.name}><dt className="text-lg font-bold text-navy">{c.name}</dt><dd className="mt-1.5 text-muted">{c.description}</dd></div>)}
        </dl>
      </Section>

      <Section id="beneficios" title="Menos tempo a formatar, mais tempo a preparar">
        <dl className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          {BENEFITS.map(([t, d]) => <div key={t} className="border-t-2 border-navy pt-5"><dt className="text-xl font-bold text-navy">{t}</dt><dd className="mt-2 text-muted">{d}</dd></div>)}
        </dl>
        <div className="mt-16 border-t border-line pt-10">
          <h3 className="text-2xl font-bold">O que estamos a construir a seguir</h3>
          <p className="mt-2 text-muted">Ainda não está disponível nem faz parte do preço atual.</p>
          <ul className="mt-6 grid gap-8 md:grid-cols-3">
            {ROADMAP.map((r) => <li key={r.name}><p className="font-bold text-navy">{r.name}</p><p className="mt-1 text-muted">{r.description}</p></li>)}
          </ul>
        </div>
      </Section>

      <Section id="planos" tone="surface" title="Começa sem pagar. Muda de plano quando precisares." intro="Pagamento mensal, sem período mínimo.">
        <PlanCards
          action={(plan) =>
            plan === "free" ? (
              <ButtonLink href="/registar" variant="navy" className="w-full">Começar gratuitamente</ButtonLink>
            ) : billing ? (
              <ButtonLink href="/registar" variant={plan === "premium" ? "primary" : "outline"} className="w-full">Criar conta para {PLANS[plan].name}</ButtonLink>
            ) : (
              <p className="text-sm text-muted">Subscrição disponível brevemente.</p>
            )
          }
        />
      </Section>

      <Section id="perguntas" title="Perguntas frequentes">
        <div className="max-w-3xl divide-y divide-line border-y border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex list-none items-center justify-between gap-5 py-5 text-lg font-semibold text-navy [&::-webkit-details-marker]:hidden">{q}<span aria-hidden className="text-2xl leading-none text-electric transition-transform group-open:rotate-45">+</span></summary>
              <p className="pb-6 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="on-navy bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-5 py-16">
          <h2 className="max-w-xl text-3xl font-bold text-white sm:text-4xl">O teu primeiro CV pode ficar pronto hoje.</h2>
          <ButtonLink href="/registar">Começar gratuitamente</ButtonLink>
        </div>
      </section>
    </>
  );
}
