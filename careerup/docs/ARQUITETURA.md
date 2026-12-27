# CareerUp: arquitetura

## Princípios

1. **Nada de fachada.** Um botão só existe se funcionar. O que ainda não está construído aparece como "em desenvolvimento" e não é vendido como disponível.
2. **O servidor decide.** Permissões, limites e modelos de CV permitidos são sempre verificados no servidor. A interface apenas reflete essas regras.
3. **Módulos por domínio.** Cada área (CV, entrevistas, faturação…) vive na sua pasta, com regras, consultas e ações próprias.
4. **Integrações substituíveis.** Stripe, IA e email estão atrás de uma única fronteira. Sem chaves, a funcionalidade fica desligada e di-lo claramente.

## Tecnologia

| Camada | Escolha | Porquê |
|---|---|---|
| Aplicação | Next.js 16 (App Router), React 19, TypeScript | Página pública, área privada e backend num só projeto |
| Estilo | Tailwind CSS 4 com variáveis de design próprias | Consistência sem depender de um kit visual externo |
| Base de dados | PostgreSQL + Drizzle ORM | Relacional, tipada, migrações SQL legíveis |
| Autenticação | Sessões em base de dados, cookie `HttpOnly`, scrypt | Sessões revogáveis de imediato, sem JWT |
| Pagamentos | Stripe Checkout + Portal do Cliente + webhooks | Os dados do cartão nunca passam pelos nossos servidores |
| IA | API da Anthropic, com respostas validadas por esquema | Respostas estruturadas, não texto solto para interpretar |
| PDF | `@react-pdf/renderer`, pré-visualizado com `pdf.js` | O que se vê no editor é o próprio PDF |
| Email | SMTP (`nodemailer`) | Funciona com qualquer fornecedor |

## Estrutura

```
src/
  app/
    (marketing)/     página inicial, termos, privacidade
    (auth)/          entrar, registar, recuperar palavra-passe
    (app)/           painel, cv, entrevistas, subscrição, definições
    admin/           administração (só para role = admin)
    api/             webhook do Stripe, PDF, exportação de dados
  modules/
    auth/            sessões, palavras-passe, tokens, limites de tentativas
    account/         perfil, exportação e eliminação da conta
    billing/         planos efetivos, permissões, quotas, Stripe
    ai/              cliente de IA (única fronteira com o fornecedor)
    cv/              esquema, modelos PDF, análise avançada
    interviews/      geração de perguntas e avaliação
    resources/       biblioteca de cartas, emails e guias
    dashboard/       resumo de atividade e progresso
    admin/           estatísticas, gestão de utilizadores, registo de ações
    email/           envio e textos
  components/        componentes partilhados
  config/            planos, dados do site, variáveis de ambiente
  db/                esquema e ligação
```

Dentro de cada módulo: `schema.ts` (validação), `queries.ts` ou `service.ts` (dados e regras) e `actions.ts` (entradas vindas da interface).

## Modelo de dados

```
users ──┬── sessions
        ├── auth_tokens          verificação de email, nova palavra-passe
        ├── subscriptions        espelho do estado no Stripe (1:1)
        ├── cvs ── cv_analyses
        ├── interviews ── interview_questions
        ├── ai_usage             quotas e consumo de tokens
        └── admin_actions        registo do que a administração altera

resources       conteúdos da biblioteca, editados na administração
stripe_events   evita processar duas vezes o mesmo webhook
rate_limits     contadores de tentativas
```

## Planos e permissões

Definidos num único ficheiro, `src/config/plans.ts`. O plano efetivo de um utilizador é o melhor entre:

- a subscrição Stripe em `active`, `trialing` ou `past_due` (o Stripe ainda está a tentar cobrar);
- um acesso oferecido pela administração, com data de fim.

| | Gratuito | Premium | Pro |
|---|---|---|---|
| CVs guardados | 1 | 50 | 50 |
| Modelos de CV | Essencial | Todos | Todos |
| Simulações por mês | 0 | 10 | 30 |
| Análises avançadas de CV por mês | 0 | 0 | 10 |
| Recursos | Básicos | Todos | Todos |

As quotas contam por mês civil (hora de Lisboa). Cada utilização é reservada numa transação com o utilizador bloqueado, para que dois pedidos simultâneos não ultrapassem o limite. Se a IA falhar, a utilização não é cobrada.

Quem desce de plano não perde nada: os CVs continuam editáveis e exportáveis, no modelo Essencial.

## Fluxos críticos

**Subscrição.** Checkout → webhook assinado → o servidor volta a ler a subscrição no Stripe → atualiza `subscriptions`. Reler evita erros quando os eventos chegam fora de ordem.

**Entrevista.** Reserva de quota → a IA gera 5 perguntas → o utilizador responde (cada resposta fica guardada) → uma única avaliação no final. São duas chamadas por simulação, o que mantém o custo previsível.

**Eliminação de conta.** Cancela a subscrição no Stripe → apaga o utilizador e, em cascata, todos os seus dados. Se o Stripe falhar, a conta não é apagada, para nunca ficar alguém a pagar sem conta.

## Segurança e dados pessoais

- Palavras-passe com scrypt e sal único. Tokens de sessão e de email guardados apenas em SHA-256.
- Todas as consultas a CVs e entrevistas filtram pelo dono.
- Limite de tentativas em entrada, registo e recuperação.
- Ações protegidas contra CSRF (verificação de origem do Next.js + cookie `SameSite=Lax`).
- Cabeçalhos de segurança: CSP, HSTS, bloqueio de iframes.
- Exportação e eliminação dos dados pelo próprio utilizador (RGPD).
- A IA recebe a profissão, o anúncio e as respostas. Na análise de CV, recebe o conteúdo sem nome nem contactos.

## Etapas

| Etapa | Conteúdo | Estado |
|---|---|---|
| 1 | Base, design, página inicial, contas, painel, CV + PDF, planos e Stripe, simulador de entrevistas, análise de CV, administração de utilizadores e subscrições | Feito |
| 2 | Biblioteca de recursos (cartas, emails, guias, portefólio) e gestão de conteúdos na administração | Feito |
| 3 | Cursos curtos: lições, exercícios, progresso, vídeos | A seguir |
| 4 | Percursos por profissão e percursos personalizados (Pro) | |

Os recursos iniciais estão em `content/recursos`. O comando `npm run content:seed` só acrescenta os que faltam: nunca altera o que foi editado na administração. Usa-se só na primeira instalação, porque volta a criar os que tiverem sido eliminados.

### Como acrescentar um módulo

1. Criar `src/modules/<nome>` e as tabelas em `src/db/schema.ts`; correr `npm run db:generate`.
2. Acrescentar a permissão ou quota em `src/config/plans.ts`.
3. Criar as páginas em `src/app/(app)/<nome>` e a entrada em `src/config/navigation.ts`.
4. Em `src/config/roadmap.ts`, retirar o módulo da lista "em desenvolvimento".
