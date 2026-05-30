from pydantic import BaseModel

from app.schemas.common import OutbreakLogResponse


class TrendPoint(BaseModel):
    label: str
    value: float


class AnalyticsResponse(BaseModel):
    weekly_outbreaks: list[TrendPoint]
    wqi_trends: list[TrendPoint]
    contamination_frequency: list[TrendPoint]
    seasonal_patterns: list[TrendPoint]
    outbreak_logs: list[OutbreakLogResponse]
