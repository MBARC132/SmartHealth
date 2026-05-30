from app.models.entities import Alert, AlertLevel, Village


def build_alert(village: Village, level: AlertLevel, title: str, message: str) -> Alert:
    return Alert(
        village_id=village.id,
        level=level,
        title=title,
        message=message,
        sms_sent=level != AlertLevel.green,
        voice_call_triggered=level == AlertLevel.red,
    )
