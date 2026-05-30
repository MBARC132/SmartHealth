from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.models.entities import User, Village
from app.schemas.common import VillageBase

router = APIRouter()


@router.get("/villages", response_model=list[VillageBase])
def get_villages(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> list[VillageBase]:
    villages = db.query(Village).order_by(Village.name.asc()).all()
    return [VillageBase.model_validate(village) for village in villages]
