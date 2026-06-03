from datetime import datetime

from pydantic import BaseModel

from app.models.entities import AlertLevel, RiskLevel, UserRole


class VillageBase(BaseModel):
    name: str
    district: str
    state: str
    population: int
    latitude: float
    longitude: float
    water_source: str
    connectivity_status: str

    model_config = {"from_attributes": True}


class VillageResponse(VillageBase):
    id: int

    model_config = {"from_attributes": True}


class VillageCreate(BaseModel):
    name: str
    district: str
    state: str
    population: int
    latitude: float
    longitude: float
    water_source: str
    connectivity_status: str


class VillageUpdate(BaseModel):
    name: str
    district: str
    state: str
    population: int
    latitude: float
    longitude: float
    water_source: str
    connectivity_status: str


class AlertResponse(BaseModel):
    id: int
    village_id: int
    village_name: str
    level: AlertLevel
    title: str
    message: str
    is_active: bool
    sms_sent: bool
    voice_call_triggered: bool
    created_at: datetime


class PredictionResponse(BaseModel):
    id: int
    village_id: int
    village_name: str
    model_name: str
    wqi_score: float
    contamination_probability: float
    risk_classification: RiskLevel
    recommended_action: str
    created_at: datetime


class SensorReadingResponse(BaseModel):
    id: int
    village_id: int
    ph: float
    turbidity: float
    tds: float
    temperature: float
    dissolved_oxygen: float
    bod: float
    cod: float
    nitrate: float
    phosphate: float
    conductivity: float
    fecal_coliform: float
    recorded_at: datetime

    model_config = {"from_attributes": True}


class ReportResponse(BaseModel):
    id: int
    village_id: int
    village_name: str
    reporter_name: str | None
    reporter_role: UserRole | None
    diarrhea_cases: int
    fever_cases: int
    vomiting_cases: int
    water_source_details: str
    notes: str
    location_hint: str
    reported_at: datetime


class OutbreakLogResponse(BaseModel):
    id: int
    village_id: int
    village_name: str
    moving_average: float
    standard_deviation: float
    cusum_score: float
    outbreak_score: float
    risk_label: AlertLevel
    created_at: datetime
