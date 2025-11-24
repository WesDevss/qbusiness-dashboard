## qbusiness-dashboard — Visão Completa (Backend + Frontend)

Este documento serve como um “manual de arquitetura” atualizado do projeto. Ele detalha estrutura de pastas, principais componentes, fluxo de dados e como tudo funciona hoje — tanto no backend FastAPI quanto no frontend React/Vite.

---

## 1. Estrutura de Pastas

```
qbusiness-dashboard/
├── main.py                      # Backend FastAPI (API Amazon Q Business)
├── aws_client.py                # Helpers para criar clientes boto3
├── requirements.txt             # Dependências do backend
├── ALERTS_FORECAST_OVERVIEW.md  # Documento específico de alertas/forecast
├── SYSTEM_OVERVIEW.md           # ESTE documento
├── frontend/                    # Aplicação React/Vite
│   ├── src/
│   │   ├── api/                 # Clients e hooks (axios, react-query)
│   │   ├── components/          # Componentes reutilizáveis e layouts
│   │   ├── contexts/            # Contexto de idioma
│   │   ├── pages/               # Páginas principais (Dashboard, Applications, etc.)
│   │   ├── router/              # Rotas do React Router
│   │   └── utils/               # Helpers visuais
│   ├── package.json, vite.config.js, etc.
├── render.yaml / Procfile       # Configuração de deploy (Render, etc.)
├── Docs auxiliares (DEPLOY_GUIDE.md, COST_EXPLORER_PERMISSIONS.md, etc.)
└── IAM_POLICY*.json             # Políticas de permissão sugeridas
```

---

## 2. Backend (FastAPI)

### 2.1 Arquitetura Geral
- `main.py` concentra todas as rotas.
- `aws_client.py` contém `get_qbusiness_client` e `get_cost_explorer_client`, que suportam:
  - Credenciais via variáveis de ambiente (`AWS_ACCESS_KEY_ID`, etc.)
  - Credenciais via headers (`X-AWS-*`), permitindo testar múltiplas contas sem reiniciar o servidor.
- Middleware CORS liberado (ou configurável via `CORS_ORIGINS`).

### 2.2 Dependências
`requirements.txt` (versões exatas podem variar):
```
fastapi
uvicorn
boto3
google-generativeai
```
> `google-generativeai` está instalado, mas o endpoint `/assistant/query` não está ativo nesta branch (foi movido para outra branch). Ainda assim, a dependência permanece pronta para quando o chatbot for habilitado novamente.

### 2.3 Endpoints Atuais

| Endpoint | Função |
|----------|--------|
| `/` | Retorna metadados da API e lista de endpoints úteis. |
| `/health` | Verifica se o backend consegue criar o cliente (dependendo das credenciais enviadas). |
| `/applications`, `/applications/{id}` | Lista e detalha aplicações do Amazon Q. |
| `/indexes`, `/indexes/{id}` | Lista e detalha índices de uma aplicação. |
| `/data-sources`, `/data-sources/{id}` | Lista e detalha fontes de dados. |
| `/data-sources/{data_source_id}/sync-jobs`, `/sync-jobs/{sync_job_id}` | Sincronizações de data source. |
| `/costs/current?days=N` | Busca custos diários via Cost Explorer (grátis). |
| `/costs/forecast?days=N` | Forecast oficial da AWS. |
| `/costs/usage?days=N` | Agrega estatísticas de uso (aplicações, índices, documentos). |
| `/alerts/status` | NOVO: avalia alertas (custo diário, mensal, forecast) sem cron jobs. |

#### 2.3.1 `/costs/current`
- Chama `ce:getCostAndUsage`.
- Primeira tentativa filtra `SERVICE = Amazon Q Business`. Se der erro/permissão, refaz sem filtro.
- Retorna `total_cost`, `currency`, `period` e `daily_costs`.

#### 2.3.2 `/costs/forecast`
- Usa `ce:getCostForecast` com `Granularity='DAILY'`.
- Se a conta não tiver forecast habilitado, retorna objeto com `error=True`.

#### 2.3.3 `/costs/usage`
- Itera sobre aplicações → índices → data sources → detalhes do índice.
- Calcula totais e o tipo de licença mais comum (usando `Counter`).

#### 2.3.4 `/alerts/status`
- Nova função `evaluate_cost_alerts` reutiliza os endpoints de custos e forecast:
  - `get_current_cost(days=1)` → alerta diário
  - `get_current_cost(days=30)` → alerta mensal
  - `get_cost_forecast(days=ALERT_FORECAST_DAYS)` → alerta por previsão
- Configuração por variáveis de ambiente:
  - `ALERT_COST_DAILY` (default 3)
  - `ALERT_COST_MONTHLY` (default 50)
  - `ALERT_FORECAST_DAYS` (default 30)
- Sem cron, sem CloudWatch, sem SNS → zero custo extra.

### 2.4 Tratamento de Erros
- **Cost Explorer**:
  - `AccessDenied` → retorna objeto com `error=True`, explicando permissão necessária (`ce:GetCostAndUsage`, `ce:GetCostForecast`).
  - `InvalidParameterValue` / `DataUnavailable` → retorna nota de que os dados podem demorar 24h.
- **Dependências AWS (boto3)**:
  - `NoCredentialsError` → status 401 explicando como definir credenciais.
  - Outros `ClientError` → status e mensagem conforme AWS.

### 2.5 Execução
```bash
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```
O backend lê as variáveis (`ALERT_*`, `AWS_*`, `CORS_ORIGINS`, etc.) antes de subir. Sem credenciais, os endpoints retornam avisos explicando que não há permissões.

---

## 3. Frontend (React + Vite + TypeScript)

### 3.1 Stack
- Vite + React 18 + TypeScript
- `axios` para HTTP (`frontend/src/api/api.ts`)
- `@tanstack/react-query` para cache/fetching (`frontend/src/api/queries.ts`)
- Contexto de idioma (`LanguageContext`) com suporte PT/EN
- Componentes visuais customizados + Tailwind/CSS

### 3.2 Estrutura de `src/`

| Pasta | Descrição |
|-------|-----------|
| `api/` | `api.ts` (instância axios com interceptors), `queries.ts` (hooks react-query). |
| `components/` | UI reusável (`Card`, `Skeleton`, etc.), componentes específicos (CostMetrics, AccountManager). |
| `components/layout/` | Navbar, Sidebar, Layout principal (sidebar fixa e área de conteúdo). |
| `components/SalomaoAssistant.tsx` | **Na branch principal atual, este arquivo foi removido** (estava em branch anterior). |
| `contexts/LanguageContext.tsx` | Troca de idioma (PT/EN) com salvamento no localStorage. |
| `pages/` | Dashboard, Applications, Indexes, DataSources, SyncJobs, etc. |
| `router/` | Configurações do React Router (rotas nomeadas). |
| `utils/cn.ts` | Helper para classes (merge de Tailwind). |

### 3.3 Fluxo principal do front
1. **Autenticação AWS**:
   - O app não usa Cognito ou login avançado.
   - Há um “Account Manager” que salva múltiplas contas AWS no `localStorage`.
   - Credenciais são aplicadas como headers em cada request via interceptor axios.
2. **Rotas**:
   - `/dashboard`: cards com aplicações, métricas de custo (`CostMetrics`), aplicações recentes.
   - `/applications`, `/applications/:id`: lista e detalhe de aplicações (inclui botões para navegar para índices).
   - `/applications/:id/indexes`, `/indexes/:id`: fluxo similar para índices e fontes de dados.
   - Rotas adicionais para SyncJobs, detalhes de sincronização, etc.
3. **CostMetrics**:
   - Usa hooks (`useCurrentCost`, `useCostForecast`, `useUsageMetrics`) para trazer dados do backend.
   - Mostra dados agregados: custo atual, forecast, uso por documentos/aplicações.
4. **Internacionalização**:
   - `LanguageContext` fornece `t(key)` para cada componente.
   - Strings em PT/EN definidas no mesmo arquivo.
5. **Layout**:
   - Sidebar fixa com navegação
   - Navbar superior mostrando status AWS
   - `Layout.tsx` envolve todo o app e injeta o `Outlet` do React Router.

### 3.4 Comunicação com Backend
Arquivo `frontend/src/api/api.ts`:
```ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

api.interceptors.request.use((config) => {
  const activeAccount = getActiveAccount()
  if (activeAccount) {
    config.headers['X-AWS-Access-Key-Id'] = activeAccount.accessKeyId
    config.headers['X-AWS-Secret-Access-Key'] = activeAccount.secretAccessKey
    config.headers['X-AWS-Region'] = activeAccount.region
  }
  return config
})
```
- Todas as requisições incluem automaticamente as credenciais ativas.
- Erros de API são convertidos para `Error` com `detail` da resposta.

### 3.5 Build/Deploy
```bash
cd frontend
npm install
npm run build   # Gera dist/ (Vite)
```
O `render.yaml` e `Procfile` indicam deploy no Render.com (ou similar), com backend via `uvicorn` e frontend via build estático servido pelo mesmo host (ou CDN, dependendo da configuração).

---

## 4. Documentação Existente
- `COST_EXPLORER_PERMISSIONS.md`: descreve políticas IAM necessárias (Cost Explorer, Q Business).
- `IAM_POLICY_*.json`: exemplos de políticas para conceder permissões específicas.
- `DEPLOY_GUIDE.md`, `README_DEPLOY.md`: instruções para subir o backend no Render e configurar variáveis.
- `ALERTS_FORECAST_OVERVIEW.md`: documento detalhado do sistema de alertas/forecast (como funcionam, como testar).
- `SYSTEM_OVERVIEW.md`: documento atual (esta visão completa).

---

## 5. Fluxo Atual do Sistema

1. **Usuário abre o frontend** → Seleciona/gera credenciais AWS.
2. **Frontend envia requests** com `X-AWS-*` para backend.
3. **Backend**:
   - Cria clientes boto3 usando os headers.
   - Faz chamadas ao Amazon Q Business e ao Cost Explorer.
   - Retorna JSON consolidado para o frontend.
4. **Alertas**:
   - Quando `/costs/current`, `/costs/forecast` ou `/alerts/status` são chamados, `evaluate_cost_alerts` usa as respostas em memória para classificar `ok`/`alert`.
5. **Frontend**:
   - Usa react-query para cachear respostas, evitar chamadas repetidas.
   - Exibe cards, tabelas e mensagens traduzidas conforme `LanguageContext`.

---

## 6. Próximos passos planejados (conforme estratégia)

1. **Alertas** — (já implementados) → próximos ajustes: UI, thresholds configuráveis no frontend.
2. **Forecast inteligente** — combinar dados reais com regressão local.
3. **Métricas de uso por hora/usuário** — sem CloudWatch pago; usar logs/APIs do Q.
4. **Gráficos e visualizações** — só depois que métricas estiverem prontas.
5. **Redesign/refinamento** — etapa final.

Tudo seguindo a priorização “DevOps sênior”: proteger orçamento primeiro, dados confiáveis depois, UI por último.

---

## 7. Resumo
- Backend consolidado no `main.py` (FastAPI) com rotas de Q Business e Cost Explorer.
- Frontend React/Vite com axios + react-query, componente de idioma e layout pronto.
- Autenticação AWS simples via headers.
- Alertas implementados em memória, sem cron nem serviços pagos.
- Documentação atualizada (`ALERTS_FORECAST_OVERVIEW` + este arquivo).

Se alguém novo entrar no projeto, basta seguir este documento para entender a estrutura completa e começar a contribuir com segurança.

