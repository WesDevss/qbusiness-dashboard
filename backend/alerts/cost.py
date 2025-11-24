from datetime import datetime, timedelta
from fastapi import HTTPException
from botocore.exceptions import ClientError


def fetch_current_cost(days: int, ce_client):
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)

    try:
        response = ce_client.get_cost_and_usage(
            TimePeriod={
                'Start': start_date.strftime('%Y-%m-%d'),
                'End': end_date.strftime('%Y-%m-%d')
            },
            Granularity='DAILY',
            Metrics=['UnblendedCost'],
            Filter={
                'Dimensions': {
                    'Key': 'SERVICE',
                    'Values': ['Amazon Q Business']
                }
            }
        )
    except ClientError:
        response = ce_client.get_cost_and_usage(
            TimePeriod={
                'Start': start_date.strftime('%Y-%m-%d'),
                'End': end_date.strftime('%Y-%m-%d')
            },
            Granularity='DAILY',
            Metrics=['UnblendedCost']
        )

    total_cost = 0.0
    daily_costs = []

    for result in response.get('ResultsByTime', []):
        cost = float(result.get('Total', {}).get('UnblendedCost', {}).get('Amount', 0))
        total_cost += cost
        daily_costs.append({
            'date': result.get('TimePeriod', {}).get('Start'),
            'cost': cost
        })

    return {
        'total_cost': round(total_cost, 2),
        'currency': response.get('ResultsByTime', [{}])[0].get('Total', {}).get('UnblendedCost', {}).get('Unit', 'USD'),
        'period': {
            'start': start_date.strftime('%Y-%m-%d'),
            'end': end_date.strftime('%Y-%m-%d'),
            'days': days
        },
        'daily_costs': daily_costs
    }


def handle_cost_errors(exc: ClientError, days: int):
    error_code = exc.response.get('Error', {}).get('Code', '')
    error_message = exc.response.get('Error', {}).get('Message', str(exc))

    if error_code in ['AccessDenied', 'UnauthorizedOperation']:
        return {
            'total_cost': 0.0,
            'currency': 'USD',
            'period': {
                'start': (datetime.now() - timedelta(days=days)).strftime('%Y-%m-%d'),
                'end': datetime.now().strftime('%Y-%m-%d'),
                'days': days
            },
            'daily_costs': [],
            'error': True,
            'error_code': error_code,
            'note': f'Sem permissões para acessar Cost Explorer. Permissão necessária: ce:GetCostAndUsage. Erro: {error_message}'
        }
    elif error_code in ['InvalidParameterValue', 'DataUnavailable']:
        return {
            'total_cost': 0.0,
            'currency': 'USD',
            'period': {
                'start': (datetime.now() - timedelta(days=days)).strftime('%Y-%m-%d'),
                'end': datetime.now().strftime('%Y-%m-%d'),
                'days': days
            },
            'daily_costs': [],
            'error': True,
            'error_code': error_code,
            'note': f'Dados de custo não disponíveis. Cost Explorer pode levar até 24h para processar dados. Erro: {error_message}'
        }

    raise HTTPException(status_code=400, detail=f'Erro ao buscar custos: {error_message}')

