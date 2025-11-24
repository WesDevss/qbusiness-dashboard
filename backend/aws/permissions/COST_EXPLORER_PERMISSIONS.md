# Permissões AWS Cost Explorer

Para que o acompanhamento de custos funcione corretamente, é necessário adicionar as seguintes permissões ao usuário/role IAM:

## Permissões Necessárias

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ce:GetCostAndUsage",
        "ce:GetCostForecast",
        "ce:DescribeCostCategoryDefinition",
        "ce:ListCostCategoryDefinitions"
      ],
      "Resource": "*"
    }
  ]
}
```

## Política AWS Gerenciada

Você também pode usar a política gerenciada da AWS:
- **AWS Cost Explorer Service Policy** (parcial)
- Ou criar uma política customizada com apenas as permissões acima

## Como Adicionar Permissões

1. Acesse o IAM Console da AWS
2. Vá em **Users** ou **Roles**
3. Selecione o usuário/role que está usando (ex: `q-monitor-bot`)
4. Clique em **Add permissions** > **Attach policies directly**
5. Crie uma nova política customizada com as permissões acima
6. Ou anexe a política `AWSCostExplorerReadOnlyAccess` (se disponível)

## Notas Importantes

- O Cost Explorer pode levar até **24 horas** para processar dados após o primeiro uso
- Se você não tiver dados históricos, a previsão (forecast) pode não estar disponível
- O filtro por serviço "Amazon Q Business" pode não funcionar se o serviço não estiver disponível no Cost Explorer ainda
- Sem permissões, o sistema mostrará $0.00 com uma mensagem de erro explicativa

## Verificação

Após adicionar as permissões, teste fazendo uma chamada direta:

```bash
aws ce get-cost-and-usage \
  --time-period Start=2025-11-01,End=2025-11-18 \
  --granularity DAILY \
  --metrics UnblendedCost
```

Se funcionar, o dashboard também funcionará.

