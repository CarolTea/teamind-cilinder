# Opção B — Funil interno do diagnóstico

Hoje você só vê quem completou o formulário (4 leads em junho, todos perfil "iniciante", cada um direcionado a um programa diferente). Para enxergar **onde as pessoas desistem**, vamos gravar cada passo do diagnóstico no banco e montar um painel.

## O que será construído

### 1. Nova tabela `diagnostic_events`
Cada visitante recebe um `session_id` (gerado no navegador, salvo em `localStorage`) e cada interação vira uma linha:

| coluna | o que guarda |
|---|---|
| `session_id` | identificador anônimo do visitante |
| `event_type` | `session_start`, `step_viewed`, `step_answered`, `lead_submitted`, `result_viewed`, `restart` |
| `step_id` | qual pergunta (ex: `s1`, `s2`, `sub_s3_a`) |
| `answer` | resposta escolhida (quando aplicável) |
| `created_at` | timestamp |
| `user_agent` / `referrer` | origem do tráfego |

RLS: `INSERT` liberado para `anon` (precisamos registrar visitante sem login); `SELECT` só via service_role (lido pela edge function do admin).

### 2. Instrumentação no app
- `DiagnosticFlow.tsx`: dispara `session_start` ao montar, `step_viewed` ao trocar de tela, `step_answered` ao escolher opção.
- `LeadCapture.tsx`: dispara `lead_submitted` no envio.
- `ResultScreen.tsx`: dispara `result_viewed` ao abrir e `restart` no botão recomeçar.
- Função utilitária `trackEvent()` em `src/lib/analytics.ts` faz `insert` direto (fire-and-forget, sem travar UI).

### 3. Página `/admin` protegida
Rota nova com tela de senha simples (senha guardada como secret `ADMIN_DASHBOARD_PASSWORD`, validada por edge function — nada hardcoded no front).

Após login, mostra:
- **Funil**: nº de sessões iniciadas → quantas viram cada etapa → quantas chegaram ao formulário → quantas viram o resultado. Com taxa de conversão e de abandono por etapa.
- **Filtro de período** (últimos 7/30 dias, mês atual, intervalo custom).
- **Distribuição de respostas** por pergunta (gráfico de barras).
- **Lista de leads** do período (nome, email, whatsapp, perfil, programa recomendado, data) com export CSV.

### 4. Edge function `admin-dashboard-stats`
Recebe senha + período, valida, retorna métricas agregadas usando `service_role` (única forma de ler `diagnostic_events` e `diagnostic_leads`).

## Detalhes técnicos

- **Migração SQL**: cria `diagnostic_events` com índices em `(session_id)` e `(created_at, event_type)`, GRANTs (`INSERT` p/ `anon` e `authenticated`, `ALL` p/ `service_role`), RLS + policy.
- **Sem PII no evento**: não gravamos nome/email em `diagnostic_events`. O cruzamento com lead acontece via `session_id` (passado também no `lead_submitted`).
- **LGPD**: como é tracking anônimo de produto sem cookie de terceiros, não precisa de banner. Documentado num comentário na função.
- **Volume**: ~10–30 eventos por sessão. Tranquilo no plano free do Cloud por muito tempo.
- **Página `/admin`** fica fora do flow normal, sem link visível, indexação bloqueada via `robots.txt`.

## Fora de escopo (fica pra depois)

- Google Analytics (Opção A — você confirmou que faz depois).
- Gráficos de origem de tráfego/UTM (depende do A).
- Alertas por email quando funil cair.

## O que preciso confirmar antes

1. **Senha do admin**: vou pedir via secret no momento da implementação — você define qualquer string forte.
2. **Período do dashboard padrão**: abre em "últimos 30 dias" — ok?
3. **Tracking retroativo**: os 4 leads de junho **não terão eventos de funil** (só passamos a gravar agora). A partir do deploy, todo visitante novo é rastreado. Tudo bem?
