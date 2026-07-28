from typing import Any

from sqlalchemy.orm import Session

from app.schemas.obras import ObraCreate
from app.services.db import fetch_all, fetch_one


def list_obras(db: Session) -> list[dict[str, Any]]:
    return fetch_all(
        db,
        """
        SELECT 
            o.*,
            p.Nombre AS NombreProyecto
        FROM dbo.Obra o
        LEFT JOIN dbo.Proyecto p ON o.IDproyecto = p.IDproyecto
        ORDER BY o.IDobra DESC
        """
    )


def create_obra(db: Session, payload: ObraCreate) -> dict[str, Any]:
    row = fetch_one(
        db,
        """
        INSERT INTO dbo.Obra (
            IDproyecto, Ubicacion, FechaMovilizacion, FechaEntregaEstimada,
            JefeProyecto, ResidenteObra, SupervisorObra, MaestroObra,
            AvanceFisico, ValorizacionActual, EstadoInventario, EstadoOperativo
        )
        OUTPUT INSERTED.IDobra
        VALUES (
            :id_proyecto, :ubicacion, :fecha_movilizacion, :fecha_entrega,
            :jefe_proyecto, :residente, :supervisor, :maestro,
            :avance, :valorizacion, :inventario, :operativo
        )
        """,
        {
            "id_proyecto": payload.IDproyecto,
            "ubicacion": payload.Ubicacion,
            "fecha_movilizacion": payload.FechaMovilizacion,
            "fecha_entrega": payload.FechaEntregaEstimada,
            "jefe_proyecto": payload.JefeProyecto,
            "residente": payload.ResidenteObra,
            "supervisor": payload.SupervisorObra,
            "maestro": payload.MaestroObra,
            "avance": payload.AvanceFisico,
            "valorizacion": payload.ValorizacionActual,
            "inventario": payload.EstadoInventario,
            "operativo": payload.EstadoOperativo,
        }
    )
    
    return fetch_one(
        db,
        """
        SELECT 
            o.*,
            p.Nombre AS NombreProyecto
        FROM dbo.Obra o
        LEFT JOIN dbo.Proyecto p ON o.IDproyecto = p.IDproyecto
        WHERE o.IDobra = :id_obra
        """,
        {"id_obra": row["IDobra"]}
    )
