from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.common import ok
from app.schemas.socios import AsociacionCreate, SocioAsociacionCreate, SocioCreate, SocioValidacionCreate
from app.application.use_cases.socios import SociosUseCase
from app.infrastructure.repositories.sql_socio_repository import SQLServerSocioRepository

router = APIRouter()

def get_socios_use_case(db: Session = Depends(get_db)):
    repository = SQLServerSocioRepository(db)
    return SociosUseCase(repository)

@router.get("")
def listar_socios(q: str | None = None, use_case: SociosUseCase = Depends(get_socios_use_case)):
    data = use_case.list_socios(q=q)
    return ok(data, {"total": len(data)})

@router.post("", status_code=201)
def crear_socio(payload: SocioCreate, use_case: SociosUseCase = Depends(get_socios_use_case)):
    return ok(use_case.create_socio(payload))

@router.get("/asociaciones")
def listar_asociaciones(use_case: SociosUseCase = Depends(get_socios_use_case)):
    return ok(use_case.list_asociaciones())

@router.post("/asociaciones", status_code=201)
def crear_asociacion(payload: AsociacionCreate, use_case: SociosUseCase = Depends(get_socios_use_case)):
    return ok(use_case.create_asociacion(payload))

@router.get("/vinculos")
def listar_vinculos(use_case: SociosUseCase = Depends(get_socios_use_case)):
    return ok(use_case.list_vinculos())

@router.post("/vinculos", status_code=201)
def vincular(payload: SocioAsociacionCreate, use_case: SociosUseCase = Depends(get_socios_use_case)):
    return ok(use_case.link_socio_asociacion(payload))

@router.get("/score")
def listar_proveedores_score(use_case: SociosUseCase = Depends(get_socios_use_case)):
    return ok(use_case.list_proveedores_score())

@router.post("/{id_socio}/validar", status_code=201)
def validar_socio(id_socio: int, payload: SocioValidacionCreate, use_case: SociosUseCase = Depends(get_socios_use_case)):
    return ok(use_case.create_socio_validacion(id_socio, payload))

@router.get("/{id_socio}/validaciones")
def listar_validaciones(id_socio: int, use_case: SociosUseCase = Depends(get_socios_use_case)):
    return ok(use_case.list_socio_validaciones(id_socio))
