from datetime import datetime

from pydantic import BaseModel


class SyndromicReportCreate(BaseModel):
    village_id: int
    reporter_id: int | None = None
    diarrhea_cases: int
    fever_cases: int
    vomiting_cases: int
    water_source_details: str
    location_hint: str
    notes: str = ""
    reported_at: datetime | None = None
