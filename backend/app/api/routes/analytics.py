from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.models.entities import OutbreakLog, Prediction, SensorReading, SyndromicReport, User
from app.schemas.analytics import AnalyticsResponse, TrendPoint
from app.schemas.common import OutbreakLogResponse
from app.services.surveillance_service import build_weekly_case_buckets

router = APIRouter()


@router.get("/analytics", response_model=AnalyticsResponse)
def get_analytics(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> AnalyticsResponse:
    reports = db.query(SyndromicReport).order_by(SyndromicReport.reported_at.asc()).all()
    predictions = db.query(Prediction).order_by(Prediction.created_at.asc()).all()
    readings = db.query(SensorReading).order_by(SensorReading.recorded_at.asc()).all()
    outbreak_logs = db.query(OutbreakLog).order_by(OutbreakLog.created_at.desc()).limit(12).all()

    weekly_outbreaks = [TrendPoint(label=label, value=total) for label, total in build_weekly_case_buckets(reports)]
    wqi_trends = [TrendPoint(label=item.created_at.strftime("%d %b"), value=item.wqi_score) for item in predictions[-8:]]
    contamination_frequency = [
        TrendPoint(label=label, value=count)
        for label, count in Counter(prediction.risk_classification.value for prediction in predictions).items()
    ]
    seasonal_patterns = [TrendPoint(label=item.recorded_at.strftime("%b"), value=item.turbidity) for item in readings[-8:]]

    return AnalyticsResponse(
        weekly_outbreaks=weekly_outbreaks,
        wqi_trends=wqi_trends,
        contamination_frequency=contamination_frequency,
        seasonal_patterns=seasonal_patterns,
        outbreak_logs=[
            OutbreakLogResponse(
                id=log.id,
                village_id=log.village_id,
                village_name=log.village.name,
                moving_average=log.moving_average,
                standard_deviation=log.standard_deviation,
                cusum_score=log.cusum_score,
                outbreak_score=log.outbreak_score,
                risk_label=log.risk_label,
                created_at=log.created_at,
            )
            for log in outbreak_logs
        ],
    )
