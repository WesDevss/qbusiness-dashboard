from datetime import datetime, timedelta
from fastapi import HTTPException
from botocore.exceptions import ClientError


def fetch_cost_forecast(days: int, ce_client):
    end_date = datetime.now() + timedelta(days=days)
    start_date = datetime.now()

    try:
        response = ce_client.get_cost_forecast(
            TimePeriod={
                'Start': start_date.strftime('%Y-%m-%d'),
                'End': end_date.strftime('%Y-%m-%d')
            },
            Metric='UNBLENDED_COST',
            Granularity='DAILY'
        )
    except Exception:
        raise ClientError(
            {'Error': {'Code': 'InvalidParameterValue', 'Message': 'Forecast not available'}},
            'get_cost_forecast'
        )

    forecast_total = 0.0
    daily_forecast = []
    unit = response.get('Total', {}).get('Unit', 'USD')

    for result in response.get('ForecastResultsByTime', []):
        mean_value = result.get('MeanValue', 0) or 0
        cost = float(mean_value)
        forecast_total += cost
        daily_forecast.append({
            'date': result.get('TimePeriod', {}).get('Start'),
            'forecast': cost
        })

    return {
        'forecast_total': round(forecast_total, 2),
        'currency': unit,
        'period': {
            'start': start_date.strftime('%Y-%m-%d'),
            'end': end_date.strftime('%Y-%m-%d'),
            'days': days
        },
        'daily_forecast': daily_forecast
    }


def handle_forecast_errors(exc: ClientError, days: int):
    error_code = exc.response.get('Error', {}).get('Code', '')
    error_message = exc.response.get('Error', {}).get('Message', str(exc))

    if error_code in ['AccessDenied', 'UnauthorizedOperation']:
        return {
            'forecast_total': 0.0,
            'currency': 'USD',
            'period': {
                'start': datetime.now().strftime('%Y-%m-%d'),
                'end': (datetime.now() + timedelta(days=days)).strftime('%Y-%m-%d'),
                'days': days
            },
            'daily_forecast': [],
            'error': True,
            'error_code': error_code,
            'note': f'Sem permissões para acessar Cost Explorer Forecast. Permissão necessária: ce:GetCostForecast. Erro: {error_message}'
        }
    elif error_code in ['InvalidParameterValue', 'DataUnavailable']:
        return {
            'forecast_total': 0.0,
            'currency': 'USD',
            'period': {
                'start': datetime.now().strftime('%Y-%m-%d'),
                'end': (datetime.now() + timedelta(days=days)).strftime('%Y-%m-%d'),
                'days': days
            },
            'daily_forecast': [],
            'error': True,
            'error_code': error_code,
            'note': f'Previsão de custos não disponível. Cost Explorer precisa de dados históricos. Erro: {error_message}'
        }

    raise HTTPException(status_code=400, detail=f'Erro ao buscar previsão: {error_message}')

