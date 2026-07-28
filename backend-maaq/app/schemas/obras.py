from datetime import date
from typing import Optional

from pydantic import BaseModel, Field

class ObraCreate(BaseModel):
    IDproyecto: Optional[int] = None
    Ubicacion: Optional[str] = Field(None, max_length=255)
    FechaMovilizacion: Optional[date] = None
    FechaEntregaEstimada: Optional[date] = None
    JefeProyecto: Optional[str] = Field(None, max_length=150)
    ResidenteObra: Optional[str] = Field(None, max_length=150)
    SupervisorObra: Optional[str] = Field(None, max_length=150)
    MaestroObra: Optional[str] = Field(None, max_length=150)
    AvanceFisico: Optional[float] = None
    ValorizacionActual: Optional[float] = None
    EstadoInventario: Optional[str] = Field(None, max_length=100)
    EstadoOperativo: Optional[str] = Field(None, max_length=100)

class ObraResponse(ObraCreate):
    IDobra: int
    NombreProyecto: Optional[str] = None
