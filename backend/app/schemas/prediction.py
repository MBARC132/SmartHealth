from datetime import datetime

from pydantic import BaseModel, Field

from app.models.entities import RiskLevel
from app.schemas.common import PredictionResponse


class PredictionInput(BaseModel):
    village_id: int
    ph: float = Field(alias="pH")
    turbidity: float
    tds: float = Field(alias="TDS")
    temperature: float
    dissolved_oxygen: float = Field(alias="DO")
    bod: float = Field(alias="BOD")
    cod: float = Field(alias="COD")
    nitrate: float
    phosphate: float
    conductivity: float
    fecal_coliform: float

    model_config = {"populate_by_name": True}


class PredictionResult(BaseModel):
    village_id: int
    village_name: str
    wqi_score: float
    risk_classification: RiskLevel
    contamination_probability: float
    recommended_action: str
    model_name: str
    created_at: datetime


class PredictionEnvelope(BaseModel):
    latest_prediction: PredictionResult
    history: list[PredictionResponse]
