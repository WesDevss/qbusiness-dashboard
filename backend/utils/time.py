from datetime import datetime


def utc_now_iso():
    """Retorna timestamp em UTC no formato ISO 8601."""
    return datetime.utcnow().isoformat() + "Z"

