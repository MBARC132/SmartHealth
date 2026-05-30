from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.models.entities import SyndromicReport, User, Village
from app.schemas.common import ReportResponse
from app.schemas.report import SyndromicReportCreate
from app.services.surveillance_service import evaluate_outbreak

router = APIRouter()


@router.post("/syndromic-report", response_model=ReportResponse)
def create_report(
    payload: SyndromicReportCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ReportResponse:
    village = db.query(Village).filter(Village.id == payload.village_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    report = SyndromicReport(
        village_id=payload.village_id,
        reporter_id=payload.reporter_id or user.id,
        diarrhea_cases=payload.diarrhea_cases,
        fever_cases=payload.fever_cases,
        vomiting_cases=payload.vomiting_cases,
        water_source_details=payload.water_source_details,
        location_hint=payload.location_hint,
        notes=payload.notes,
        reported_at=payload.reported_at or datetime.utcnow(),
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    evaluate_outbreak(village, db)

    return ReportResponse(
        id=report.id,
        village_id=village.id,
        village_name=village.name,
        reporter_name=user.full_name,
        reporter_role=user.role,
        diarrhea_cases=report.diarrhea_cases,
        fever_cases=report.fever_cases,
        vomiting_cases=report.vomiting_cases,
        water_source_details=report.water_source_details,
        notes=report.notes,
        location_hint=report.location_hint,
        reported_at=report.reported_at,
    )
