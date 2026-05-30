from pydantic import BaseModel

from app.schemas.common import AlertResponse, PredictionResponse, ReportResponse, SensorReadingResponse, VillageBase


class SummaryMetric(BaseModel):
    label: str
    value: str
    trend: str
    tone: str


class DashboardVillageCard(BaseModel):
    village: VillageBase
    latest_wqi: float
    risk_level: str
    contamination_probability: float
    active_alerts: int
    weekly_cases: int


class DashboardSummary(BaseModel):
    metrics: list[SummaryMetric]
    villages: list[DashboardVillageCard]
    active_alerts: list[AlertResponse]
    recent_reports: list[ReportResponse]
    recent_readings: list[SensorReadingResponse]
    prediction_history: list[PredictionResponse]
