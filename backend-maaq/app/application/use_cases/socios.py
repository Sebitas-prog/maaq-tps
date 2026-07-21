from typing import List, Dict, Any, Optional
from app.core.errors import AppError
from app.application.interfaces.socio_repository import SocioRepository
from app.schemas.socios import SocioCreate, AsociacionCreate, SocioAsociacionCreate, SocioValidacionCreate

class SociosUseCase:
    def __init__(self, repository: SocioRepository):
        self.repository = repository

    def list_socios(self, q: Optional[str] = None) -> List[Dict[str, Any]]:
        return self.repository.list_socios(q)

    def create_socio(self, payload: SocioCreate) -> Dict[str, Any]:
        exists = self.repository.get_socio_by_document(payload.numero_documento)
        if exists:
            raise AppError("El documento del socio ya esta registrado", 409, "DOCUMENTO_DUPLICADO", "numero_documento")
        
        id_socio = self.repository.create_socio(payload.model_dump())
        socio = self.repository.get_socio_by_id(id_socio)
        if not socio:
            raise AppError("Socio no encontrado", 404, "NOT_FOUND")
        return socio

    def list_asociaciones(self) -> List[Dict[str, Any]]:
        return self.repository.list_asociaciones()

    def create_asociacion(self, payload: AsociacionCreate) -> Dict[str, Any]:
        id_asociacion = self.repository.create_asociacion(payload.model_dump())
        asoc = self.repository.get_asociacion_by_id(id_asociacion)
        if not asoc:
            raise AppError("Asociacion no encontrada", 404, "NOT_FOUND")
        return asoc

    def list_vinculos(self) -> List[Dict[str, Any]]:
        return self.repository.list_vinculos()

    def link_socio_asociacion(self, payload: SocioAsociacionCreate) -> Dict[str, Any]:
        socio = self.repository.get_socio_by_id(payload.id_socio)
        if not socio:
            raise AppError("Socio no encontrado", 404, "NOT_FOUND")
            
        asoc = self.repository.get_asociacion_by_id(payload.id_asociacion)
        if not asoc:
            raise AppError("Asociacion no encontrada", 404, "NOT_FOUND")
            
        exists = self.repository.get_vinculo(payload.id_socio, payload.id_asociacion)
        if exists:
            raise AppError("El socio ya esta vinculado a esta asociacion", 409, "VINCULO_DUPLICADO")
            
        id_vinculo = self.repository.create_vinculo(payload.model_dump())
        return {"id_socio_asociacion": id_vinculo, **payload.model_dump()}

    def list_proveedores_score(self) -> List[Dict[str, Any]]:
        return self.repository.list_proveedores_score()

    def create_socio_validacion(self, id_socio: int, payload: SocioValidacionCreate) -> Dict[str, Any]:
        socio = self.repository.get_socio_by_id(id_socio)
        if not socio:
            raise AppError("Socio no encontrado", 404, "NOT_FOUND")
            
        id_validacion = self.repository.create_socio_validacion(id_socio, payload.model_dump())
        
        desc = f"Validado socio ID {id_socio} con sunat={payload.estado_sunat}, rnp={payload.estado_rnp}, riesgo={payload.score_riesgo}"
        self.repository.register_audit_validacion(id_validacion, desc)
        
        return {"IDvalidacion": id_validacion, **payload.model_dump(), "id_socio": id_socio}

    def list_socio_validaciones(self, id_socio: int) -> List[Dict[str, Any]]:
        socio = self.repository.get_socio_by_id(id_socio)
        if not socio:
            raise AppError("Socio no encontrado", 404, "NOT_FOUND")
        return self.repository.list_socio_validaciones(id_socio)
