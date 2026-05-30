from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.models.entities import Alert, Prediction, SensorReading, SyndromicReport, User, Village
from app.schemas.common import AlertResponse, PredictionResponse, ReportResponse, SensorReadingResponse, VillageBase
from app.schemas.dashboard import DashboardSummary, DashboardVillageCard, SummaryMetric

router = APIRouter()


@router.get("/dashboard-summary", response_model=DashboardSummary)
def dashboard_summary(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> DashboardSummary:
    villages = db.query(Village).all()
    alerts = db.query(Alert).order_by(Alert.created_at.desc()).limit(6).all()
    reports = db.query(SyndromicReport).order_by(SyndromicReport.reported_at.desc()).limit(6).all()
    readings = db.query(SensorReading).order_by(SensorReading.recorded_at.desc()).limit(8).all()
    predictions = db.query(Prediction).order_by(Prediction.created_at.desc()).limit(8).all()

    village_cards: list[DashboardVillageCard] = []
    for village in villages:
        latest_prediction = (
            db.query(Prediction)
            .filter(Prediction.village_id == village.id)
            .order_by(Prediction.created_at.desc())
            .first()
        )
        latest_reports = (
            db.query(SyndromicReport)
            .filter(SyndromicReport.village_id == village.id)
            .order_by(SyndromicReport.reported_at.desc())
            .limit(4)
            .all()
        )
        weekly_cases = sum(
            report.diarrhea_cases + report.fever_cases + report.vomiting_cases for report in latest_reports
        )
        village_cards.append(
            DashboardVillageCard(
                village=VillageBase.model_validate(village),
                latest_wqi=latest_prediction.wqi_score if latest_prediction else 0,
                risk_level=latest_prediction.risk_classification.value if latest_prediction else "Unknown",
                contamination_probability=latest_prediction.contamination_probability if latest_prediction else 0,
                active_alerts=sum(1 for alert in village.alerts if alert.is_active),
                weekly_cases=weekly_cases,
            )
        )

    avg_wqi = round(sum(card.latest_wqi for card in village_cards) / len(village_cards), 1) if village_cards else 0.0
    high_risk = sum(1 for card in village_cards if card.risk_level == "High")
    total_cases = sum(card.weekly_cases for card in village_cards)

    return DashboardSummary(
        metrics=[
            SummaryMetric(label="Average WQI", value=str(avg_wqi), trend="+3.4 vs last week", tone="safe"),
            SummaryMetric(label="High Risk Villages", value=str(high_risk), trend="Needs action", tone="high"),
            SummaryMetric(label="Weekly Case Load", value=str(total_cases), trend="ASHA synced", tone="moderate"),
            SummaryMetric(label="Active Alerts", value=str(len([a for a in alerts if a.is_active])), trend="Live", tone="alert"),
        ],
        villages=village_cards,
        active_alerts=[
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
        ],
        recent_reports=[
            ReportResponse(
                id=report.id,
                village_id=report.village_id,
                village_name=report.village.name,
                reporter_name=report.reporter.full_name if report.reporter else None,
                reporter_role=report.reporter.role if report.reporter else None,
                diarrhea_cases=report.diarrhea_cases,
                fever_cases=report.fever_cases,
                vomiting_cases=report.vomiting_cases,
                water_source_details=report.water_source_details,
                notes=report.notes,
                location_hint=report.location_hint,
                reported_at=report.reported_at,
            )
            for report in reports
        ],
        recent_readings=[SensorReadingResponse.model_validate(reading) for reading in readings],
        prediction_history=[
            PredictionResponse(
                id=prediction.id,
                village_id=prediction.village_id,
                village_name=prediction.village.name,
                model_name=prediction.model_name,
                wqi_score=prediction.wqi_score,
                contamination_probability=prediction.contamination_probability,
                risk_classification=prediction.risk_classification,
                recommended_action=prediction.recommended_action,
                created_at=prediction.created_at,
            )
            for prediction in predictions
        ],
    )
