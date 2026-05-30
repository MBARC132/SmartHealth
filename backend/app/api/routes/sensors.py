from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.models.entities import AlertLevel, SensorReading, User, Village
from app.schemas.prediction import PredictionEnvelope, PredictionInput
from app.schemas.sensor import SensorUploadRequest
from app.services.alert_service import build_alert
from app.services.ml_service import generate_prediction

router = APIRouter()


def _ingest_sensor(payload: SensorUploadRequest, db: Session) -> PredictionEnvelope:
    village = db.query(Village).filter(Village.id == payload.village_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    reading = SensorReading(
        village_id=payload.village_id,
        ph=payload.ph,
        turbidity=payload.turbidity,
        tds=payload.tds,
        temperature=payload.temperature,
        dissolved_oxygen=payload.dissolved_oxygen,
        bod=payload.bod,
        cod=payload.cod,
        nitrate=payload.nitrate,
        phosphate=payload.phosphate,
        conductivity=payload.conductivity,
        fecal_coliform=payload.fecal_coliform,
        recorded_at=payload.timestamp or datetime.utcnow(),
    )
    db.add(reading)
    db.commit()

    prediction_input = PredictionInput(
        village_id=payload.village_id,
        pH=payload.ph,
        turbidity=payload.turbidity,
        TDS=payload.tds,
        temperature=payload.temperature,
        DO=payload.dissolved_oxygen,
        BOD=payload.bod,
        COD=payload.cod,
        nitrate=payload.nitrate,
        phosphate=payload.phosphate,
        conductivity=payload.conductivity,
        fecal_coliform=payload.fecal_coliform,
    )
    latest = generate_prediction(prediction_input, village, db)

    if latest.risk_classification.value == "High":
        db.add(
            build_alert(
                village=village,
                level=AlertLevel.red,
                title=f"{village.name} sensor anomaly detected",
                message="ESP32 stream indicates unsafe WQI and elevated contamination probability.",
            )
        )
        db.commit()

    return PredictionEnvelope(latest_prediction=latest, history=[])


@router.post("/sensor-upload", response_model=PredictionEnvelope)
def sensor_upload(
    payload: SensorUploadRequest,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> PredictionEnvelope:
    return _ingest_sensor(payload, db)


@router.post("/api/sensors/upload", response_model=PredictionEnvelope, include_in_schema=False)
def sensor_upload_esp32(payload: SensorUploadRequest, db: Session = Depends(get_db)) -> PredictionEnvelope:
    return _ingest_sensor(payload, db)
