from dataclasses import dataclass
from typing import Optional


@dataclass
class Socio:
    id_tipo_documento: int
    numero_documento: str
    apellido_paterno: str
    nombre_calle: str
    numero_calle: str
    email: str
    celular: str
    id_codigo_postal: int
    id_tipo_calle: int
    apellido_materno: Optional[str] = None
    nombres: Optional[str] = None
    id_socio: Optional[int] = None


@dataclass
class Asociacion:
    codigo_departamento: str
    id_codigo_postal: int
    id_tipo_calle: int
    nombre_calle: str
    numero_calle: str
    razon_social: str
    denominacion: str
    id_departamento: int
    id_asociacion: Optional[int] = None
    departamento_nombre: Optional[str] = None
    total_socios: Optional[int] = None


@dataclass
class SocioValidacion:
    estado_sunat: str
    estado_rnp: str
    score_riesgo: str
    id_socio: int
    detalles: Optional[str] = None
    id_validacion: Optional[int] = None
    fecha_validacion: Optional[str] = None
