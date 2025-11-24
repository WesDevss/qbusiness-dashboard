from botocore.exceptions import ClientError
from fastapi import HTTPException

from backend.alerts.cost import fetch_current_cost, handle_cost_errors
from backend.alerts.forecast import fetch_cost_forecast, handle_forecast_errors
from backend.utils.time import utc_now_iso


def evaluate_cost_alerts(ce_client, daily_threshold: float, monthly_threshold: float, forecast_days: int):
    try:
        daily_cost_data = fetch_current_cost(1, ce_client)
    except ClientError as exc:
        daily_cost_data = handle_cost_errors(exc, 1)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    try:
        monthly_cost_data = fetch_current_cost(30, ce_client)
    except ClientError as exc:
        monthly_cost_data = handle_cost_errors(exc, 30)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    try:
        forecast_data = fetch_cost_forecast(forecast_days, ce_client)
    except ClientError as exc:
        forecast_data = handle_forecast_errors(exc, forecast_days)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    daily_cost = daily_cost_data.get('total_cost', 0)
    monthly_cost = monthly_cost_data.get('total_cost', 0)
    forecast_total = forecast_data.get('forecast_total', 0)

    return {
        "generated_at": utc_now_iso(),
        "thresholds": {
            "daily_usd": daily_threshold,
            "monthly_usd": monthly_threshold,
            "forecast_days": forecast_days
        },
        "sections": {
            "daily_cost": {
                "status": "alert" if daily_cost >= daily_threshold else "ok",
                "total": daily_cost,
                "currency": daily_cost_data.get('currency', 'USD'),
                "data": daily_cost_data
            },
            "monthly_cost": {
                "status": "alert" if monthly_cost >= monthly_threshold else "ok",
                "total": monthly_cost,
                "currency": monthly_cost_data.get('currency', 'USD'),
                "data": monthly_cost_data
            },
            "forecast": {
                "status": "alert" if forecast_total >= monthly_threshold else "ok",
                "forecast_total": forecast_total,
                "currency": forecast_data.get('currency', 'USD'),
                "data": forecast_data
            }
        }
    }

