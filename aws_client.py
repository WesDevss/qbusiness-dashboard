import os
from typing import Optional

import boto3
from botocore.config import Config


def get_qbusiness_client(
    access_key: Optional[str] = None,
    secret_key: Optional[str] = None,
    region: Optional[str] = None
):
    """
    Cria um cliente boto3 para Amazon Q Business.
    
    Args:
        access_key: AWS Access Key ID (opcional, usa variável de ambiente se não fornecido)
        secret_key: AWS Secret Access Key (opcional, usa variável de ambiente se não fornecido)
        region: AWS Region (opcional, usa variável de ambiente se não fornecido)
    
    Returns:
        Cliente boto3 configurado
    """
    # Usa parâmetros fornecidos ou variáveis de ambiente
    final_region = region or os.getenv("AWS_REGION") or os.getenv("AWS_DEFAULT_REGION")
    if not final_region:
        raise RuntimeError("Defina AWS_REGION ou AWS_DEFAULT_REGION no ambiente ou via header.")

    final_access_key = access_key or os.getenv("AWS_ACCESS_KEY_ID")
    final_secret_key = secret_key or os.getenv("AWS_SECRET_ACCESS_KEY")
    
    config = Config(
        retries={
            "max_attempts": 3,
            "mode": "standard",
        }
    )
    
    if final_access_key and final_secret_key:
        return boto3.client(
            "qbusiness",
            region_name=final_region,
            aws_access_key_id=final_access_key,
            aws_secret_access_key=final_secret_key,
            config=config
        )
    else:
        # Tenta usar credenciais do AWS CLI se não fornecidas
        return boto3.client("qbusiness", region_name=final_region, config=config)


def get_cost_explorer_client(
    access_key: Optional[str] = None,
    secret_key: Optional[str] = None,
    region: Optional[str] = None
):
    """Cria cliente boto3 para AWS Cost Explorer"""
    config = Config(
        retries={
            'max_attempts': 3,
            'mode': 'standard'
        }
    )
    
    # Cost Explorer usa us-east-1 por padrão
    final_region = region or os.getenv("AWS_REGION") or os.getenv("AWS_DEFAULT_REGION") or "us-east-1"
    
    final_access_key = access_key or os.getenv("AWS_ACCESS_KEY_ID")
    final_secret_key = secret_key or os.getenv("AWS_SECRET_ACCESS_KEY")
    
    if final_access_key and final_secret_key:
        return boto3.client(
            "ce",  # Cost Explorer
            region_name=final_region,
            aws_access_key_id=final_access_key,
            aws_secret_access_key=final_secret_key,
            config=config
        )
    else:
        return boto3.client("ce", region_name=final_region, config=config)

