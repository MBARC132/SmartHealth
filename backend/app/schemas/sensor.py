from datetime import datetime

from pydantic import BaseModel


class SensorUploadRequest(BaseModel):
    village_id: int
    ph: float
    turbidity: float
    tds: float
    temperature: float = 26.0
    dissolved_oxygen: float = 7.4
    bod: float = 3.1
    cod: float = 18.0
    nitrate: float = 11.0
    phosphate: float = 1.2
    conductivity: float = 320.0
    fecal_coliform: float = 40.0
    timestamp: datetime | None = None
