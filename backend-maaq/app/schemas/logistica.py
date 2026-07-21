from decimal import Decimal
from pydantic import BaseModel, Field


class RequerimientoCreate(BaseModel):
    id_proyecto: int = Field(gt=0)
    partida: str = Field(min_length=1, max_length=120)
    material: str = Field(min_length=1, max_length=120)
    cantidad: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    unidad_medida: str = Field(min_length=1, max_length=20)


class RecepcionCreate(BaseModel):
    id_requerimiento: int = Field(gt=0)
    inspector: str = Field(min_length=1, max_length=80)
    orden_compra: str = Field(min_length=1, max_length=30)
    guia_remision: str = Field(min_length=1, max_length=30)
    cantidad_recibida: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    estado_calidad: str = Field(min_length=1, max_length=25)  # 'conforme', 'no_conforme'
    fecha_recepcion: str  # YYYY-MM-DD
    observacion: str | None = Field(default=None, max_length=250)
