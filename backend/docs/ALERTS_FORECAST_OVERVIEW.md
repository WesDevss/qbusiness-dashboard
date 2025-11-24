## Visão Geral Atualmente Implementada

Este documento resume o funcionamento do backend FastAPI do projeto `qbusiness-dashboard` após a adição dos alertas e ajustes recentes. O objetivo é explicar todos os componentes relevantes, como cada endpoint foi pensado e como garantimos **zero custo adicional** na AWS.

---

## 1. Configuração Principal (`main.py`)

- **FastAPI** inicializa com CORS aberto (ou configurável via `CORS_ORIGINS`).
- **Clientes AWS**: `get_qbusiness_client` e `get_cost_explorer_client` são "dependencies" injettadas via `Depends`, permitindo uso dos headers `X-AWS-*` ou variáveis de ambiente. Isso possibilita testes com múltiplas contas sem reconfigurar o backend.

### Variáveis de Alertas
```python
ALERT_COST_DAILY = float(os.getenv("ALERT_COST_DAILY", "3"))
ALERT_COST_MONTHLY = float(os.getenv("ALERT_COST_MONTHLY", "50"))
ALERT_FORECAST_DAYS = int(os.getenv("ALERT_FORECAST_DAYS", "30"))
```
- **Sem custos extras**: Tudo calculado em memória, usando apenas chamadas ao Cost Explorer (API gratuita) quando a dashboard consome os endpoints.
- Os limites podem ser alterados via variáveis de ambiente, sem tocar em código.

---

## 2. Endpoints existentes

| Endpoint | Descrição |
|----------|-----------|
| `/` | Lista de endpoints disponíveis (agora inclui custos/alertas). |
| `/health` | Verifica se o backend consegue instanciar o `qbusiness_client`. |
| `/applications`, `/indexes`, `/data-sources`, etc. | Já existentes para navegar pelos recursos do Q Business. |
| `/costs/current?days=N` | Busca custos diários via `ce:getCostAndUsage` (filtrando por serviço “Amazon Q Business” quando possível). |
| `/costs/forecast?days=N` | Usa `ce:getCostForecast` (gratuito) para prever custos futuros. |
| `/costs/usage?days=N` | Percorre aplicações/índices no Q Business para gerar métricas agregadas de uso. |
| **`/alerts/status` (novo)** | Retorna a avaliação dos alertas (diário, mensal, forecast). |

Observação: os endpoints que consultam o Cost Explorer sempre tentam filtrar o serviço “Amazon Q Business”. Quando o filtro falha (por exemplo, conta sem dados), eles repetem a chamada sem filtro para garantir retorno.

---

## 3. Funções importantes

### `get_current_cost(days, ce_client)`
- Busca custos diários com `ce:getCostAndUsage`.
- Primeira tentativa com Filter `SERVICE = Amazon Q Business`. Se falhar (erro de permissão ou serviço não encontrado), tenta sem filtro.
- Retorna:
  - `total_cost`
  - `currency`
  - `period` (start/end/days)
  - `daily_costs` (lista com custo por dia)
- **Tratamento de erros**: se for `AccessDenied`, devolve 0 com nota explicando permissões necessárias (ex.: `ce:GetCostAndUsage`).

### `get_cost_forecast(days, ce_client)`
- Usa `ce:getCostForecast` com `Granularity='DAILY'`.
- Se a chamada falhar (por exemplo, conta sem forecast habilitado), devolve um objeto padrão com `error=True`.

### `get_usage_metrics(days, client)`
- Percorre todas as aplicações (`list_applications`), depois cada índice (`list_indices`), depois `list_data_sources` e `get_index` para coletar estatísticas:
  - total de aplicações, índices, data sources, documentos
  - tipo de licença mais comum (baseado no campo `type` dos índices)
- Usa `Counter` para determinar o tipo de índice mais frequente.

---

## 4. Avaliação de Alertas (`evaluate_cost_alerts`)

Essa função centraliza a lógica dos alertas sem cron jobs:

1. **Custo diário**: reutiliza `get_current_cost(days=1)` e compara com `ALERT_COST_DAILY`.
2. **Custo mensal**: reutiliza `get_current_cost(days=30)` e compara com `ALERT_COST_MONTHLY`.
3. **Forecast**: reutiliza `get_cost_forecast(days=ALERT_FORECAST_DAYS)` e compara o total com o limite mensal.

Retorno:
```json
{
  "generated_at": "...",
  "thresholds": {...},
  "sections": {
    "daily_cost": { "status": "ok|alert", "total": ..., "data": {...} },
    "monthly_cost": { ... },
    "forecast": { ... }
  }
}
```

### Por que isso não gera custo?
- Nenhum job agendado (cron, Lambda, Step Functions). A função só roda quando `/alerts/status` (ou os endpoints de custo) são chamados.
- Nenhum log enviado para CloudWatch (somente stdout local do Uvicorn).
- Nenhum serviço adicional (SNS, SQS, DynamoDB, etc).
- Todo o cálculo é feito na memória da própria instância.

---

## 5. Novos Endpoints

### `/alerts/status`
- `GET` simples.
- Depende apenas do Cost Explorer (free).
- Exemplo de resposta (de teste real):
```json
{
  "generated_at": "2025-11-24T14:29:35.469352Z",
  "thresholds": { "daily_usd": 3.0, "monthly_usd": 50.0, "forecast_days": 30 },
  "sections": {
    "daily_cost": { "status": "ok", "total": 0.0, ... },
    "monthly_cost": { "status": "ok", "total": 0.0, ... },
    "forecast": { "status": "alert", "forecast_total": 187.45, ... }
  }
}
```
- O `status` muda para `"alert"` quando o valor ultrapassa o limite configurado.

### `/` (root)
- Agora lista explicitamente os novos endpoints:
  - `costs_current`
  - `costs_forecast`
  - `costs_usage`
  - `alerts_status`

Isso ajuda o frontend (e quem usa manualmente) a descobrir as rotas disponíveis.

---

## 6. Como testar rapidamente

1. **Defina as variáveis (opcional)**:
   ```powershell
   $Env:ALERT_COST_DAILY = "3"
   $Env:ALERT_COST_MONTHLY = "50"
   python -m uvicorn main:app --host 0.0.0.0 --port 8000
   ```
2. **Chame os endpoints**:
   ```powershell
   curl -X GET http://127.0.0.1:8000/alerts/status `
     -H "X-AWS-Region: us-east-1" `
     -H "X-AWS-Access-Key-Id: ... " `
     -H "X-AWS-Secret-Access-Key: ... "
   ```
3. **Resultados**:
   - `status` `"ok"` quando abaixo do limite
   - `status` `"alert"` quando ultrapassa
   - Forecast mostra a previsão diária e total, então é fácil rastrear se o Q Business vai exceder o budget.

---

## 7. Próximos passos (planejados)

1. **Forecast “inteligente”** (regressão linear local + forecast AWS) — ainda em memória, sem serviços pagos.
2. **Métricas de uso por hora/usuário** utilizando as próprias APIs do Q (sem CloudWatch customizado).
3. **Gráficos no frontend** somente depois que os dados estiverem confiáveis.
4. **Redesign/UI refinada** como etapa final.

Toda essa evolução foi planejada para seguir a ordem de prioridade “DevOps sênior”: alertas → forecast → métricas → gráficos → refinamento.

---

## 8. Resumo dos benefícios

- ✅ Zero custo extra (sem Lambda, CloudWatch, SNS, etc).
- ✅ Alertas disponíveis imediatamente para proteger o budget.
- ✅ Forecast e métricas reutilizam APIs gratuitas.
- ✅ Código modular: novos recursos podem ser adicionados conforme a sequência planejada.

Se precisar ajustar thresholds, adicionar novos tipos de alerta ou expor essas informações no frontend, é só reutilizar essa base. Tudo já está estruturado para crescer com segurança financeira e previsibilidade. 💪

