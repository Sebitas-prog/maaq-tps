from sqlalchemy.orm import Session
from app.core.errors import AppError
from app.schemas.logistica import RequerimientoCreate, RecepcionCreate
from app.services.db import execute, fetch_all, fetch_one, require_one


def list_requerimientos(db: Session) -> list[dict]:
    return fetch_all(
        db,
        """
        SELECT 
            r.*,
            p.Nombre AS NombreProyecto
        FROM dbo.Logistica_Requerimiento r
        JOIN dbo.Proyecto p ON r.IDproyecto = p.IDproyecto
        ORDER BY r.IDrequerimiento DESC
        """
    )


def create_requerimiento(db: Session, payload: RequerimientoCreate) -> dict:
    require_one(
        db, 
        "SELECT IDproyecto FROM dbo.Proyecto WHERE IDproyecto = :id_proyecto", 
        {"id_proyecto": payload.id_proyecto}, 
        "Proyecto no encontrado"
    )
    row = fetch_one(
        db,
        """
        INSERT INTO dbo.Logistica_Requerimiento (IDproyecto, Partida, Material, Cantidad, UnidadMedida, Estado)
        OUTPUT INSERTED.IDrequerimiento AS IDrequerimiento
        VALUES (:id_proyecto, :partida, :material, :cantidad, :unidad_medida, 'pendiente')
        """,
        payload.model_dump()
    )
    execute(
        db,
        """
        INSERT INTO dbo.RRHH_Auditoria (Modulo, Accion, Entidad, EntidadID, Descripcion, Payload)
        VALUES ('Logistica', 'INSERT_REQ', 'Logistica_Requerimiento', :id_req, :desc, NULL)
        """,
        {
            "id_req": row["IDrequerimiento"],
            "desc": f"Creado requerimiento de {payload.cantidad} {payload.unidad_medida} de {payload.material} para proyecto ID {payload.id_proyecto}"
        }
    )
    return {**row, **payload.model_dump(), "estado": "pendiente"}


def validate_requerimiento(db: Session, id_req: int, estado: str) -> dict:
    if estado not in ("aprobado_erp", "rechazado"):
        raise AppError("Estado invalido para validacion", 400, "INVALID_STATE")
    req = require_one(
        db,
        "SELECT * FROM dbo.Logistica_Requerimiento WHERE IDrequerimiento = :id_req",
        {"id_req": id_req},
        "Requerimiento no encontrado"
    )
    execute(
        db,
        "UPDATE dbo.Logistica_Requerimiento SET Estado = :estado WHERE IDrequerimiento = :id_req",
        {"estado": estado, "id_req": id_req}
    )
    execute(
        db,
        """
        INSERT INTO dbo.RRHH_Auditoria (Modulo, Accion, Entidad, EntidadID, Descripcion, Payload)
        VALUES ('Logistica', 'VALIDATE_REQ', 'Logistica_Requerimiento', :id_req, :desc, NULL)
        """,
        {
            "id_req": id_req,
            "desc": f"Validado requerimiento {id_req} con resultado: {estado}"
        }
    )
    return {**req, "estado": estado}


def list_recepciones(db: Session) -> list[dict]:
    return fetch_all(
        db,
        """
        SELECT 
            rec.*,
            req.Material,
            req.UnidadMedida,
            p.Nombre AS NombreProyecto
        FROM dbo.Logistica_Recepcion rec
        JOIN dbo.Logistica_Requerimiento req ON rec.IDrequerimiento = req.IDrequerimiento
        JOIN dbo.Proyecto p ON req.IDproyecto = p.IDproyecto
        ORDER BY rec.IDrecepcion DESC
        """
    )


def create_recepcion(db: Session, payload: RecepcionCreate) -> dict:
    req = require_one(
        db,
        "SELECT * FROM dbo.Logistica_Requerimiento WHERE IDrequerimiento = :id_requerimiento",
        {"id_requerimiento": payload.id_requerimiento},
        "Requerimiento no encontrado"
    )
    if req["Estado"] != "aprobado_erp":
        raise AppError("El requerimiento debe estar aprobado por el ERP antes de ser recibido en obra", 400, "REQ_NOT_APPROVED")
        
    row = fetch_one(
        db,
        """
        INSERT INTO dbo.Logistica_Recepcion 
            (IDrequerimiento, Inspector, OrdenCompra, GuiaRemision, CantidadRecibida, EstadoCalidad, FechaRecepcion, Observacion)
        OUTPUT INSERTED.IDrecepcion AS IDrecepcion
        VALUES 
            (:id_requerimiento, :inspector, :orden_compra, :guia_remision, :cantidad_recibida, :estado_calidad, :fecha_recepcion, :observacion)
        """,
        payload.model_dump()
    )
    execute(
        db,
        """
        INSERT INTO dbo.RRHH_Auditoria (Modulo, Accion, Entidad, EntidadID, Descripcion, Payload)
        VALUES ('Logistica', 'INSERT_RECEPCION', 'Logistica_Recepcion', :id_recepcion, :desc, NULL)
        """,
        {
            "id_recepcion": row["IDrecepcion"],
            "desc": f"Recibido material para requerimiento ID {payload.id_requerimiento} en obra. Cantidad: {payload.cantidad_recibida}. Calidad: {payload.estado_calidad}"
        }
    )
    return {**row, **payload.model_dump()}


def get_kardex(db: Session) -> list[dict]:
    return fetch_all(
        db,
        """
        SELECT 
            rec.IDrecepcion,
            req.IDrequerimiento,
            p.Nombre AS NombreProyecto,
            req.Material,
            req.Partida,
            rec.CantidadRecibida,
            req.UnidadMedida,
            rec.Inspector,
            rec.OrdenCompra,
            rec.GuiaRemision,
            rec.EstadoCalidad,
            rec.FechaRecepcion,
            rec.Observacion
        FROM dbo.Logistica_Recepcion rec
        JOIN dbo.Logistica_Requerimiento req ON rec.IDrequerimiento = req.IDrequerimiento
        JOIN dbo.Proyecto p ON req.IDproyecto = p.IDproyecto
        ORDER BY rec.FechaRecepcion DESC, rec.IDrecepcion DESC
        """
    )
