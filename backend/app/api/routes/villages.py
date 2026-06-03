from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db, require_admin
from app.models.entities import User, Village
from app.schemas.common import VillageCreate, VillageResponse, VillageUpdate

router = APIRouter()


@router.get("/villages", response_model=list[VillageResponse])
def get_villages(db: Session = Depends(get_db), _: User = Depends(get_current_user)) -> list[VillageResponse]:
    villages = db.query(Village).order_by(Village.name.asc()).all()
    return [VillageResponse.model_validate(village) for village in villages]


@router.post("/villages", response_model=VillageResponse, status_code=status.HTTP_201_CREATED)
def create_village(
    payload: VillageCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> VillageResponse:
    existing = db.query(Village).filter(Village.name == payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Village with this name already exists")

    village = Village(**payload.model_dump())
    db.add(village)
    db.commit()
    db.refresh(village)
    return VillageResponse.model_validate(village)


@router.put("/villages/{village_id}", response_model=VillageResponse)
def update_village(
    village_id: int,
    payload: VillageUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> VillageResponse:
    village = db.query(Village).filter(Village.id == village_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    duplicate = db.query(Village).filter(Village.name == payload.name, Village.id != village_id).first()
    if duplicate:
        raise HTTPException(status_code=400, detail="Village with this name already exists")

    for field, value in payload.model_dump().items():
        setattr(village, field, value)

    db.commit()
    db.refresh(village)
    return VillageResponse.model_validate(village)


@router.delete("/villages/{village_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_village(
    village_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Response:
    village = db.query(Village).filter(Village.id == village_id).first()
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")

    db.delete(village)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
