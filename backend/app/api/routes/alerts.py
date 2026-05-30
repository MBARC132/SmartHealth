from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.models.entities import Alert, User
from app.schemas.common import AlertResponse

router = APIRouter()


@router.get("/alerts", response_model=list[AlertResponse])
def get_alerts(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> list[AlertResponse]:
    alerts = db.query(Alert).order_by(Alert.created_at.desc()).all()
    return [
        AlertResponse(
            id=alert.id,
            village_id=alert.village_id,
            village_name=alert.village.name,
            level=alert.level,
            title=alert.title,
            message=alert.message,
            is_active=alert.is_active,
            sms_sent=alert.sms_sent,
            voice_call_triggered=alert.voice_call_triggered,
            created_at=alert.created_at,
        )
        for alert in alerts
    ]
