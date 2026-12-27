# CareerUp

Plataforma de criação de CV e preparação para entrevistas, por subscrição.
A estrutura, as decisões técnicas e as próximas etapas estão em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Correr localmente

Precisas de Node.js 20.9 ou superior e PostgreSQL 16.

```bash
npm install
cp .env.example .env        # confirma DATABASE_URL
npm run db:migrate
npm run content:seed        # biblioteca de recursos inicial
npm run dev                 # http://localhost:3000
```

Sem mais configuração já funcionam as contas, o painel, os CVs e a administração. Os emails aparecem na consola.

Para teres acesso à administração, regista-te na plataforma e corre:

```bash
npm run admin:promote -- o-teu-email@exemplo.pt
```

Em **Administração → Resumo** vês o que falta configurar. Em **Recursos** crias, editas e publicas conteúdos. Em **Utilizadores** podes oferecer acesso Premium ou Pro para testar sem pagar.

## Ativar as integrações

**Inteligência artificial.** Define `ANTHROPIC_API_KEY`. O modelo muda-se em `AI_MODEL`. Cada simulação faz duas chamadas e cada análise faz uma. O consumo de tokens aparece na administração.

**Stripe.** Começa em modo de teste.

1. Define `STRIPE_SECRET_KEY` com a chave `sk_test_…`.
2. Corre `npm run stripe:setup`. Cria produtos, preços e portal do cliente, e mostra as variáveis a copiar.
3. Cria o webhook com os eventos indicados pelo comando e copia o segredo para `STRIPE_WEBHOOK_SECRET`. Localmente: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
4. Subscreve, muda de plano e cancela com o cartão de teste `4242 4242 4242 4242`.
5. Repete com a chave real quando fores lançar.

Para mudar um preço, altera `src/config/plans.ts` e corre outra vez o `stripe:setup`. Quem já subscreveu mantém o preço antigo.

**Email.** Define `SMTP_URL` e `EMAIL_FROM`. Sem isto, em produção ninguém consegue recuperar a palavra-passe.

## Antes de receber clientes

- [ ] Preencher `LEGAL_NAME`, `LEGAL_TAX_ID`, `LEGAL_ADDRESS` e `CONTACT_EMAIL`
- [ ] Rever os termos e a política de privacidade com um jurista
- [ ] Confirmar com a contabilidade o IVA e a emissão de faturas certificadas (os recibos do Stripe não substituem uma fatura certificada em Portugal)
- [ ] `APP_URL` em HTTPS e proxy que defina `X-Forwarded-For` (usado nos limites de tentativas)
- [ ] Cópias de segurança automáticas da base de dados
- [ ] Testar o ciclo completo de subscrição no modo de teste do Stripe
- [ ] Avaliar a qualidade das simulações reais em várias profissões

## Publicar

É uma aplicação Next.js com servidor: precisa de alojamento Node.js e PostgreSQL, e não funciona no GitHub Pages. Na primeira instalação corre também `npm run content:seed`. Não o repitas em cada versão, porque voltaria a criar recursos que tenhas eliminado. Em cada versão: `npm ci`, `npm run db:migrate`, `npm run build`, `npm run start`. As páginas com IA podem demorar mais de um minuto, por isso confirma o tempo máximo por pedido do alojamento.

## Verificações

```bash
npm run typecheck && npm run lint
npm test                    # regras, quotas e webhooks (PostgreSQL em memória)
npm run build && npm run test:e2e
```

Os testes ponta a ponta usam a base `careerup_e2e`, que é esvaziada em cada execução, e uma IA simulada.
