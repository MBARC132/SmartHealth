from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models.entities import Alert, AlertLevel, Prediction, RiskLevel, SensorReading, SyndromicReport, User, UserRole, Village
from app.services.surveillance_service import evaluate_outbreak


def seed_database(db: Session) -> None:
    if db.query(Village).count() > 0:
        return

    villages = [
        Village(
            name="Sarasgaon",
            district="Nagpur",
            state="Maharashtra",
            population=3800,
            latitude=21.1458,
            longitude=79.0882,
            water_source="Handpump",
            connectivity_status="Intermittent",
        ),
        Village(
            name="Bhagirathpur",
            district="Varanasi",
            state="Uttar Pradesh",
            population=5200,
            latitude=25.3176,
            longitude=82.9739,
            water_source="Tube well",
            connectivity_status="Low bandwidth",
        ),
        Village(
            name="Jaligram",
            district="Ranchi",
            state="Jharkhand",
            population=2900,
            latitude=23.3441,
            longitude=85.3096,
            water_source="Pond-fed treatment unit",
            connectivity_status="Offline-ready",
        ),
    ]
    db.add_all(villages)
    db.flush()

    users = [
        User(full_name="Aarohi Patil", email="admin@jalrakshak.in", hashed_password=get_password_hash("Admin@123"), role=UserRole.admin),
        User(full_name="Sushma Devi", email="asha@jalrakshak.in", hashed_password=get_password_hash("Asha@123"), role=UserRole.asha),
        User(full_name="Ritesh Kumar", email="officer@jalrakshak.in", hashed_password=get_password_hash("Officer@123"), role=UserRole.district_officer),
    ]
    db.add_all(users)
    db.flush()

    now = datetime.utcnow()
    for index, village in enumerate(villages):
        for day_offset in range(7):
            db.add(
                SensorReading(
                    village_id=village.id,
                    ph=7.1 + (index * 0.15) - (day_offset * 0.03),
                    turbidity=4.0 + index + day_offset * 0.7,
                    tds=240 + index * 45 + day_offset * 12,
                    temperature=25.5 + index,
                    dissolved_oxygen=7.9 - (index * 0.3),
                    bod=2.8 + (day_offset * 0.2),
                    cod=16 + day_offset * 1.5,
                    nitrate=9 + index * 3 + day_offset * 0.8,
                    phosphate=0.8 + index * 0.25,
                    conductivity=280 + index * 35 + day_offset * 9,
                    fecal_coliform=20 + index * 14 + day_offset * 7,
                    recorded_at=now - timedelta(days=6 - day_offset),
                )
            )

        db.add(
            Prediction(
                village_id=village.id,
                model_name="seeded_random_forest",
                wqi_score=82 - index * 18,
                contamination_probability=0.22 + index * 0.2,
                risk_classification=[RiskLevel.safe, RiskLevel.moderate, RiskLevel.high][index],
                recommended_action=[
                    "Maintain chlorination cycle and monitor weekly.",
                    "Increase testing frequency and community awareness.",
                    "Deploy emergency purification and issue advisories immediately.",
                ][index],
                created_at=now - timedelta(hours=index * 6),
            )
        )
        db.add(
            SyndromicReport(
                village_id=village.id,
                reporter_id=users[1].id,
                diarrhea_cases=2 + index * 2,
                fever_cases=4 + index * 2,
                vomiting_cases=1 + index,
                water_source_details=village.water_source,
                location_hint=f"Ward {index + 1}",
                notes="Cluster reported by ASHA field visit.",
                reported_at=now - timedelta(days=index),
            )
        )
        db.add(
            Alert(
                village_id=village.id,
                level=[AlertLevel.green, AlertLevel.amber, AlertLevel.red][index],
                title=f"{village.name} water surveillance bulletin",
                message="Automated advisory generated from latest AI and field surveillance feeds.",
                sms_sent=index > 0,
                voice_call_triggered=index == 2,
            )
        )

    db.commit()

    for village in villages:
        evaluate_outbreak(village, db)
