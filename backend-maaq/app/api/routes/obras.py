from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.common import ok
from app.schemas.obras import ObraCreate
from app.services import obras as service

router = APIRouter()

@router.get("")
def listar_obras(db: Session = Depends(get_db)):
    return ok(service.list_obras(db))

@router.post("", status_code=201)
def crear_obra(payload: ObraCreate, db: Session = Depends(get_db)):
    return ok(service.create_obra(db, payload))
