from sqlalchemy.orm import Session

from app.ml.model_loader import model_registry
from app.models.entities import Prediction, RiskLevel, Village
from app.schemas.prediction import PredictionInput, PredictionResult

FEATURE_ORDER = [
    "ph",
    "turbidity",
    "tds",
    "temperature",
    "dissolved_oxygen",
    "bod",
    "cod",
    "nitrate",
    "phosphate",
    "conductivity",
    "fecal_coliform",
]


def _heuristic_wqi(payload: PredictionInput) -> tuple[float, float]:
    penalty = 0.0
    penalty += abs(payload.ph - 7.0) * 5
    penalty += max(0.0, payload.turbidity - 5) * 1.8
    penalty += max(0.0, payload.tds - 300) * 0.03
    penalty += max(0.0, payload.bod - 3) * 4
    penalty += max(0.0, payload.cod - 20) * 0.8
    penalty += max(0.0, payload.nitrate - 10) * 1.7
    penalty += max(0.0, payload.phosphate - 1.0) * 6
    penalty += max(0.0, payload.fecal_coliform - 30) * 0.5
    penalty -= max(0.0, payload.dissolved_oxygen - 7.5) * 1.4
    wqi = max(5.0, min(98.0, 92.0 - penalty))
    contamination_probability = max(0.05, min(0.98, 1 - (wqi / 100)))
    return round(wqi, 2), round(contamination_probability, 2)


def _classify(wqi: float) -> tuple[RiskLevel, str]:
    if wqi >= 75:
        return RiskLevel.safe, "Continue routine chlorination and weekly surveillance."
    if wqi >= 45:
        return RiskLevel.moderate, "Increase source testing, community advisories, and ASHA follow-up."
    return RiskLevel.high, "Issue contamination warning, deploy water purification, and activate field response."


def generate_prediction(payload: PredictionInput, village: Village, db: Session) -> PredictionResult:
    values = [[getattr(payload, field) for field in FEATURE_ORDER]]
    model_name = "heuristic_fallback"

    if model_registry.random_forest is not None:
        try:
            model_name = "random_forest"
            wqi_score = float(model_registry.random_forest.predict(values)[0])
            contamination_probability = round(max(0.05, min(0.99, 1 - (wqi_score / 100))), 2)
        except Exception:
            wqi_score, contamination_probability = _heuristic_wqi(payload)
            model_name = "heuristic_fallback"
    else:
        wqi_score, contamination_probability = _heuristic_wqi(payload)

    risk_classification, recommended_action = _classify(wqi_score)
    prediction = Prediction(
        village_id=village.id,
        model_name=model_name,
        wqi_score=round(wqi_score, 2),
        contamination_probability=contamination_probability,
        risk_classification=risk_classification,
        recommended_action=recommended_action,
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)

    return PredictionResult(
        village_id=village.id,
        village_name=village.name,
        wqi_score=prediction.wqi_score,
        risk_classification=prediction.risk_classification,
        contamination_probability=prediction.contamination_probability,
        recommended_action=prediction.recommended_action,
        model_name=prediction.model_name,
        created_at=prediction.created_at,
    )
