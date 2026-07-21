from abc import ABC, abstractmethod
from typing import List, Optional, Dict, Any


class SocioRepository(ABC):
    @abstractmethod
    def list_socios(self, q: Optional[str] = None) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def get_socio_by_document(self, numero_documento: str) -> Optional[Dict[str, Any]]:
        pass

    @abstractmethod
    def get_socio_by_id(self, id_socio: int) -> Optional[Dict[str, Any]]:
        pass

    @abstractmethod
    def create_socio(self, payload: Dict[str, Any]) -> int:
        pass

    @abstractmethod
    def list_asociaciones(self) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def get_asociacion_by_id(self, id_asociacion: int) -> Optional[Dict[str, Any]]:
        pass

    @abstractmethod
    def create_asociacion(self, payload: Dict[str, Any]) -> int:
        pass

    @abstractmethod
    def get_vinculo(self, id_socio: int, id_asociacion: int) -> Optional[Dict[str, Any]]:
        pass
        
    @abstractmethod
    def create_vinculo(self, payload: Dict[str, Any]) -> int:
        pass

    @abstractmethod
    def list_vinculos(self) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def create_socio_validacion(self, id_socio: int, payload: Dict[str, Any]) -> int:
        pass
        
    @abstractmethod
    def register_audit_validacion(self, id_validacion: int, descripcion: str) -> None:
        pass

    @abstractmethod
    def list_socio_validaciones(self, id_socio: int) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def list_proveedores_score(self) -> List[Dict[str, Any]]:
        pass
