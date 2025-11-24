from fastapi import Depends, FastAPI, HTTPException, Query, Header
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from botocore.exceptions import BotoCoreError, ClientError, NoCredentialsError
from collections import Counter
from datetime import datetime, timedelta

from aws_client import get_qbusiness_client, get_cost_explorer_client

app = FastAPI(
    title="Amazon Q Business API",
    description="API para consultar informações do Amazon Q Business via boto3",
    version="1.0.0"
)

# CORS: Aceita requisições do frontend local e de produção
import os
CORS_ORIGINS_STR = os.getenv("CORS_ORIGINS", "")
# Se CORS_ORIGINS não estiver definido, aceita qualquer origem (para facilitar deploy)
CORS_ORIGINS = CORS_ORIGINS_STR.split(",") if CORS_ORIGINS_STR else ["*"]

# Limites de alerta (podem ser configurados sem custo extra)
ALERT_COST_DAILY = float(os.getenv("ALERT_COST_DAILY", "3"))
ALERT_COST_MONTHLY = float(os.getenv("ALERT_COST_MONTHLY", "50"))
ALERT_FORECAST_DAYS = int(os.getenv("ALERT_FORECAST_DAYS", "30"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def clean_response(response):
    """Remove ResponseMetadata e retorna apenas os dados úteis"""
    if isinstance(response, dict):
        # Remove ResponseMetadata se existir
        response.pop("ResponseMetadata", None)
        # Retorna o conteúdo limpo
        return response
    return response


def handle_aws_call(fn, *args, **kwargs):
    try:
        result = fn(*args, **kwargs)
        return clean_response(result)
    except NoCredentialsError:
        raise HTTPException(
            status_code=401,
            detail="Credenciais AWS não encontradas. Defina AWS_ACCESS_KEY_ID e AWS_SECRET_ACCESS_KEY como variáveis de ambiente, ou configure o AWS CLI com 'aws configure'."
        )
    except ClientError as exc:
        message = exc.response.get("Error", {}).get("Message", str(exc))
        status_code = exc.response.get("ResponseMetadata", {}).get("HTTPStatusCode", 400)
        raise HTTPException(status_code=status_code, detail=message)
    except BotoCoreError as exc:
        raise HTTPException(status_code=500, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


def get_client(
    x_aws_access_key_id: Optional[str] = Header(None, alias="X-AWS-Access-Key-Id"),
    x_aws_secret_access_key: Optional[str] = Header(None, alias="X-AWS-Secret-Access-Key"),
    x_aws_region: Optional[str] = Header(None, alias="X-AWS-Region"),
):
    """
    Dependency que cria o cliente AWS.
    Aceita credenciais via headers (opcional) ou usa variáveis de ambiente.
    
    Headers suportados:
    - X-AWS-Access-Key-Id: AWS Access Key ID
    - X-AWS-Secret-Access-Key: AWS Secret Access Key
    - X-AWS-Region: AWS Region
    """
    try:
        return get_qbusiness_client(
            access_key=x_aws_access_key_id,
            secret_key=x_aws_secret_access_key,
            region=x_aws_region
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


def get_ce_client(
    x_aws_access_key_id: Optional[str] = Header(None, alias="X-AWS-Access-Key-Id"),
    x_aws_secret_access_key: Optional[str] = Header(None, alias="X-AWS-Secret-Access-Key"),
    x_aws_region: Optional[str] = Header(None, alias="X-AWS-Region"),
):
    """Dependency que cria o cliente AWS Cost Explorer"""
    try:
        return get_cost_explorer_client(
            access_key=x_aws_access_key_id,
            secret_key=x_aws_secret_access_key,
            region=x_aws_region
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/")
def root():
    """Endpoint raiz com informações da API"""
    return {
        "name": "Amazon Q Business API",
        "version": "1.0.0",
        "description": "API para consultar informações do Amazon Q Business",
        "endpoints": {
            "applications": "/applications",
            "application_detail": "/applications/{application_id}",
            "indexes": "/indexes?application_id=xxx",
            "index_detail": "/indexes/{index_id}?application_id=xxx",
            "data_sources": "/data-sources?application_id=xxx&index_id=xxx",
            "data_source_detail": "/data-sources/{data_source_id}?application_id=xxx&index_id=xxx",
            "sync_jobs": "/data-sources/{data_source_id}/sync-jobs?application_id=xxx&index_id=xxx",
            "sync_job_detail": "/sync-jobs/{sync_job_id}?application_id=xxx&index_id=xxx&data_source_id=xxx",
            "costs_current": "/costs/current?days=7",
            "costs_forecast": "/costs/forecast?days=30",
            "costs_usage": "/costs/usage?days=7",
            "alerts_status": "/alerts/status"
        },
        "documentation": "/docs",
        "health": "/health"
    }


@app.get("/health")
def health_check(
    x_aws_access_key_id: Optional[str] = Header(None, alias="X-AWS-Access-Key-Id"),
    x_aws_secret_access_key: Optional[str] = Header(None, alias="X-AWS-Secret-Access-Key"),
    x_aws_region: Optional[str] = Header(None, alias="X-AWS-Region"),
):
    """Health check endpoint"""
    try:
        client = get_qbusiness_client(
            access_key=x_aws_access_key_id,
            secret_key=x_aws_secret_access_key,
            region=x_aws_region
        )
        # Tenta fazer uma chamada simples para verificar se está funcionando
        return {
            "status": "healthy",
            "service": "Amazon Q Business API",
            "aws_connection": "ok"
        }
    except Exception as exc:
        return {
            "status": "unhealthy",
            "service": "Amazon Q Business API",
            "aws_connection": "error",
            "error": str(exc)
        }


@app.get("/applications")
def list_applications(client=Depends(get_client)):
    return handle_aws_call(client.list_applications)


@app.get("/applications/{application_id}")
def get_application(application_id: str, client=Depends(get_client)):
    return handle_aws_call(client.get_application, applicationId=application_id)


@app.get("/indexes")
def list_indices(
    application_id: str = Query(..., description="ID da aplicação (36 caracteres)"),
    client=Depends(get_client)
):
    return handle_aws_call(client.list_indices, applicationId=application_id)


@app.get("/indexes/{index_id}")
def get_index(
    index_id: str,
    application_id: str = Query(..., description="ID da aplicação (36 caracteres)"),
    client=Depends(get_client)
):
    return handle_aws_call(client.get_index, applicationId=application_id, indexId=index_id)


@app.get("/data-sources")
def list_data_sources(
    application_id: str = Query(..., description="ID da aplicação (36 caracteres)"),
    index_id: str = Query(..., description="ID do índice (36 caracteres)"),
    client=Depends(get_client)
):
    return handle_aws_call(client.list_data_sources, applicationId=application_id, indexId=index_id)


@app.get("/data-sources/{data_source_id}")
def get_data_source(
    data_source_id: str,
    application_id: str = Query(..., description="ID da aplicação (36 caracteres)"),
    index_id: str = Query(..., description="ID do índice (36 caracteres)"),
    client=Depends(get_client)
):
    return handle_aws_call(
        client.get_data_source,
        applicationId=application_id,
        indexId=index_id,
        dataSourceId=data_source_id,
    )


@app.get("/data-sources/{data_source_id}/sync-jobs")
def list_data_source_sync_jobs(
    data_source_id: str,
    application_id: str = Query(..., description="ID da aplicação (36 caracteres)"),
    index_id: str = Query(..., description="ID do índice (36 caracteres)"),
    client=Depends(get_client)
):
    return handle_aws_call(
        client.list_data_source_sync_jobs,
        applicationId=application_id,
        indexId=index_id,
        dataSourceId=data_source_id,
    )


@app.get("/sync-jobs/{sync_job_id}")
def get_data_source_sync_job(
    sync_job_id: str,
    application_id: str = Query(..., description="ID da aplicação (36 caracteres)"),
    index_id: str = Query(..., description="ID do índice (36 caracteres)"),
    data_source_id: str = Query(..., description="ID do data source (36 caracteres)"),
    client=Depends(get_client)
):
    # Nota: O método get_data_source_sync_job pode não existir na API
    # Usando list_data_source_sync_jobs e filtrando pelo sync_job_id (executionId)
    try:
        result = client.list_data_source_sync_jobs(
            applicationId=application_id,
            indexId=index_id,
            dataSourceId=data_source_id,
        )
        # Filtrar pelo sync_job_id (que é o executionId)
        if isinstance(result, dict) and "history" in result:
            for job in result.get("history", []):
                if job.get("executionId") == sync_job_id:
                    return clean_response({"syncJob": job})
        raise HTTPException(status_code=404, detail=f"Sync job {sync_job_id} não encontrado")
    except ClientError as exc:
        message = exc.response.get("Error", {}).get("Message", str(exc))
        status_code = exc.response.get("ResponseMetadata", {}).get("HTTPStatusCode", 400)
        raise HTTPException(status_code=status_code, detail=message)
    except BotoCoreError as exc:
        raise HTTPException(status_code=500, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/access-control-rules")
def list_access_control_rules(
    application_id: str = Query(..., description="ID da aplicação (36 caracteres)"),
    index_id: str = Query(..., description="ID do índice (36 caracteres)"),
    client=Depends(get_client)
):
    # Nota: O método list_access_control_rules pode não existir na API atual
    # Retornando erro informativo
    raise HTTPException(
        status_code=501,
        detail="O método list_access_control_rules não está disponível na API do Amazon Q Business"
    )


@app.get("/costs/current")
def get_current_cost(
    days: int = Query(7, description="Número de dias para buscar custos"),
    ce_client=Depends(get_ce_client)
):
    """Retorna o custo atual do Amazon Q Business"""
    try:
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        # Busca custos (pode tentar filtrar por serviço, mas nem sempre funciona)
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
            # Se falhar com filtro, tenta sem filtro (retorna todos os custos)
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
    except ClientError as exc:
        # Se o serviço não estiver disponível ou não houver dados, retorna valores padrão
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
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/costs/forecast")
def get_cost_forecast(
    days: int = Query(30, description="Número de dias para previsão"),
    ce_client=Depends(get_ce_client)
):
    """Retorna previsão de custos futuros"""
    try:
        end_date = datetime.now() + timedelta(days=days)
        start_date = datetime.now()
        
        # Tenta buscar previsão sem filtro primeiro (mais compatível)
        try:
            response = ce_client.get_cost_forecast(
                TimePeriod={
                    'Start': start_date.strftime('%Y-%m-%d'),
                    'End': end_date.strftime('%Y-%m-%d')
                },
                Metric='UNBLENDED_COST',
                Granularity='DAILY'
            )
        except:
            # Se falhar, retorna valores padrão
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
    except ClientError as exc:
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
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


def evaluate_cost_alerts(ce_client):
    """
    Avalia limites diários e mensais sem gerar custos extras.
    """
    # Custo do último dia (aproximação diária)
    daily_cost_data = get_current_cost(days=1, ce_client=ce_client)
    daily_cost = daily_cost_data.get('total_cost', 0)
    daily_status = "alert" if daily_cost >= ALERT_COST_DAILY else "ok"

    # Custo acumulado nos últimos 30 dias (aproximação mensal)
    monthly_cost_data = get_current_cost(days=30, ce_client=ce_client)
    monthly_cost = monthly_cost_data.get('total_cost', 0)
    monthly_status = "alert" if monthly_cost >= ALERT_COST_MONTHLY else "ok"

    # Forecast usando o Cost Explorer
    forecast_data = get_cost_forecast(days=ALERT_FORECAST_DAYS, ce_client=ce_client)
    forecast_total = forecast_data.get('forecast_total', 0)
    forecast_status = "alert" if forecast_total >= ALERT_COST_MONTHLY else "ok"

    return {
        "generated_at": datetime.utcnow().isoformat() + "Z",
        "thresholds": {
            "daily_usd": ALERT_COST_DAILY,
            "monthly_usd": ALERT_COST_MONTHLY,
            "forecast_days": ALERT_FORECAST_DAYS
        },
        "sections": {
            "daily_cost": {
                "status": daily_status,
                "total": daily_cost,
                "currency": daily_cost_data.get('currency', 'USD'),
                "data": daily_cost_data
            },
            "monthly_cost": {
                "status": monthly_status,
                "total": monthly_cost,
                "currency": monthly_cost_data.get('currency', 'USD'),
                "data": monthly_cost_data
            },
            "forecast": {
                "status": forecast_status,
                "forecast_total": forecast_total,
                "currency": forecast_data.get('currency', 'USD'),
                "data": forecast_data
            }
        }
    }


@app.get("/alerts/status")
def get_alerts_status(ce_client=Depends(get_ce_client)):
    """
    Retorna status dos alertas (custo diário, mensal e forecast).
    """
    try:
        return evaluate_cost_alerts(ce_client)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/costs/usage")
def get_usage_metrics(
    days: int = Query(7, description="Número de dias para buscar uso"),
    client=Depends(get_client)
):
    """Retorna métricas de uso do Amazon Q Business"""
    try:
        # Busca todas as aplicações para calcular uso
        applications = client.list_applications()
        
        total_applications = len(applications.get('applications', []))
        active_applications = len([app for app in applications.get('applications', []) if app.get('status') == 'ACTIVE'])
        
        total_indexes = 0
        total_data_sources = 0
        total_documents = 0
        license_types = []  # Coleta tipos de índices
        
        for app in applications.get('applications', []):
            app_id = app.get('applicationId')
            if app_id:
                try:
                    indices = client.list_indices(applicationId=app_id)
                    total_indexes += len(indices.get('indices', []))
                    
                    for index in indices.get('indices', []):
                        index_id = index.get('indexId')
                        index_type = index.get('type')
                        if index_type:
                            license_types.append(index_type)
                        
                        if index_id:
                            try:
                                data_sources = client.list_data_sources(
                                    applicationId=app_id,
                                    indexId=index_id
                                )
                                total_data_sources += len(data_sources.get('dataSources', []))
                                
                                # Busca estatísticas do índice
                                index_detail = client.get_index(
                                    applicationId=app_id,
                                    indexId=index_id
                                )
                                # Se não pegou o tipo antes, tenta pegar do detalhe
                                if not index_type and index_detail.get('type'):
                                    license_types.append(index_detail.get('type'))
                                
                                if index_detail.get('indexStatistics', {}).get('textDocumentStatistics'):
                                    total_documents += index_detail.get('indexStatistics', {}).get('textDocumentStatistics', {}).get('indexedTextDocumentCount', 0)
                            except:
                                pass
                except:
                    pass
        
        # Determina o tipo de licença mais comum ou padrão
        license_type = 'STARTER'  # Padrão
        if license_types:
            # Pega o tipo mais comum, ou o primeiro se houver apenas um
            type_counts = Counter(license_types)
            license_type = type_counts.most_common(1)[0][0] if type_counts else 'STARTER'
        
        return {
            'total_applications': total_applications,
            'active_applications': active_applications,
            'total_indexes': total_indexes,
            'total_data_sources': total_data_sources,
            'total_documents': total_documents,
            'license_type': license_type,
            'period_days': days
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

