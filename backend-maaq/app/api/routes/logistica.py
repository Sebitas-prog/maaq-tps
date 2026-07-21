from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.common import ok
from app.schemas.logistica import RequerimientoCreate, RecepcionCreate
from app.services import logistica as service

router = APIRouter()


@router.get("/requerimientos")
def listar_requerimientos(db: Session = Depends(get_db)):
    return ok(service.list_requerimientos(db))


@router.post("/requerimientos", status_code=201)
def crear_requerimiento(payload: RequerimientoCreate, db: Session = Depends(get_db)):
    return ok(service.create_requerimiento(db, payload))


@router.post("/requerimientos/{id_req}/validar")
def validar_requerimiento(id_req: int, payload: dict, db: Session = Depends(get_db)):
    estado = payload.get("estado", "aprobado_erp")
    return ok(service.validate_requerimiento(db, id_req, estado))


@router.get("/recepciones")
def listar_recepciones(db: Session = Depends(get_db)):
    return ok(service.list_recepciones(db))


@router.post("/recepciones", status_code=201)
def crear_recepcion(payload: RecepcionCreate, db: Session = Depends(get_db)):
    return ok(service.create_recepcion(db, payload))


@router.get("/kardex")
def consultar_kardex(db: Session = Depends(get_db)):
    return ok(service.get_kardex(db))
