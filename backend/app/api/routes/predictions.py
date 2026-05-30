from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.models.entities import Prediction, User, Village
from app.schemas.common import PredictionResponse
from app.schemas.prediction import PredictionEnvelope, PredictionInput
from app.services.ml_service import generate_prediction

router = APIRouter()


@router.post("/predict", response_model=PredictionEnvelope)
def predict(
    payload: PredictionInput,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
) -> PredictionEnvelope:
    village = db.query(Village).filter(Village.id == payload.village_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    latest = generate_prediction(payload, village, db)
    history = (
        db.query(Prediction)
        .filter(Prediction.village_id == village.id)
        .order_by(Prediction.created_at.desc())
        .limit(10)
        .all()
    )
    return PredictionEnvelope(
        latest_prediction=latest,
        history=[
            PredictionResponse(
                id=item.id,
                village_id=item.village_id,
                village_name=village.name,
                model_name=item.model_name,
                wqi_score=item.wqi_score,
                contamination_probability=item.contamination_probability,
                risk_classification=item.risk_classification,
                recommended_action=item.recommended_action,
                created_at=item.created_at,
            )
            for item in history
        ],
    )
