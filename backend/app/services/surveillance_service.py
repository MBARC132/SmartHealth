from collections import defaultdict

from sqlalchemy.orm import Session

from app.ml.outbreak_prediction import outbreak_score
from app.models.entities import AlertLevel, OutbreakLog, SyndromicReport, Village
from app.services.alert_service import build_alert


def evaluate_outbreak(village: Village, db: Session) -> OutbreakLog:
    reports = (
        db.query(SyndromicReport)
        .filter(SyndromicReport.village_id == village.id)
        .order_by(SyndromicReport.reported_at.asc())
        .all()
    )
    series = [report.diarrhea_cases + report.fever_cases + report.vomiting_cases for report in reports][-8:]
    metrics = outbreak_score(series)

    log = OutbreakLog(
        village_id=village.id,
        moving_average=float(metrics["moving_average"]),
        standard_deviation=float(metrics["standard_deviation"]),
        cusum_score=float(metrics["cusum_score"]),
        outbreak_score=float(metrics["outbreak_score"]),
        risk_label=AlertLevel(metrics["risk_label"]),
    )
    db.add(log)

    if log.risk_label != AlertLevel.green:
        db.add(
            build_alert(
                village=village,
                level=log.risk_label,
                title=f"{village.name} outbreak risk escalation",
                message=(
                    f"Syndromic surveillance shows elevated case clusters in {village.name}. "
                    "Field verification and water-source response recommended."
                ),
            )
        )

    db.commit()
    db.refresh(log)
    return log


def build_weekly_case_buckets(reports: list[SyndromicReport]) -> list[tuple[str, int]]:
    buckets: defaultdict[str, int] = defaultdict(int)
    for report in reports:
        key = report.reported_at.strftime("Week %W")
        buckets[key] += report.diarrhea_cases + report.fever_cases + report.vomiting_cases
    return [(label, total) for label, total in sorted(buckets.items())][-8:]
