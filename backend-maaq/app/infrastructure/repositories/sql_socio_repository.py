from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from app.application.interfaces.socio_repository import SocioRepository
from app.services.db import fetch_all, fetch_one, execute


class SQLServerSocioRepository(SocioRepository):
    def __init__(self, db: Session):
        self.db = db

    def list_socios(self, q: Optional[str] = None) -> List[Dict[str, Any]]:
        params: dict[str, object] = {}
        where = ""
        if q:
            where = """
            WHERE NumeroDocumento LIKE :q
               OR Nombres LIKE :q
               OR ApellidoPaterno LIKE :q
               OR Email LIKE :q
            """
            params["q"] = f"%{q}%"
        return fetch_all(self.db, f"SELECT * FROM dbo.Socio {where} ORDER BY IDsocio DESC", params)

    def get_socio_by_document(self, numero_documento: str) -> Optional[Dict[str, Any]]:
        return fetch_one(self.db, "SELECT IDsocio FROM dbo.Socio WHERE NumeroDocumento = :numero_documento", {"numero_documento": numero_documento})

    def get_socio_by_id(self, id_socio: int) -> Optional[Dict[str, Any]]:
        return fetch_one(self.db, "SELECT * FROM dbo.Socio WHERE IDsocio = :id_socio", {"id_socio": id_socio})

    def create_socio(self, payload: Dict[str, Any]) -> int:
        row = fetch_one(
            self.db,
            """
            INSERT INTO dbo.Socio
                (IDtipoDocumento, NumeroDocumento, ApellidoPaterno, ApellidoMaterno, Nombres,
                 IDcodigoPostal, IDtipoCalle, NombreCalle, NumeroCalle, Email, Celular)
            OUTPUT INSERTED.IDsocio AS IDsocio
            VALUES
                (:id_tipo_documento, :numero_documento, :apellido_paterno, :apellido_materno, :nombres,
                 :id_codigo_postal, :id_tipo_calle, :nombre_calle, :numero_calle, :email, :celular)
            """,
            payload,
        )
        return row["IDsocio"]

    def list_asociaciones(self) -> List[Dict[str, Any]]:
        return fetch_all(
            self.db,
            """
            SELECT
                a.*,
                d.Nombre AS DepartamentoNombre,
                (SELECT COUNT(1) FROM dbo.Socio_Asociacion sa WHERE sa.IDasociacion = a.IDasociacion) AS TotalSocios
            FROM dbo.Asociacion a
            LEFT JOIN dbo.Departamento d ON a.IDdepartamento = d.IDdepartamento
            ORDER BY a.IDasociacion DESC
            """,
        )

    def get_asociacion_by_id(self, id_asociacion: int) -> Optional[Dict[str, Any]]:
        return fetch_one(self.db, "SELECT * FROM dbo.Asociacion WHERE IDasociacion = :id_asociacion", {"id_asociacion": id_asociacion})

    def create_asociacion(self, payload: Dict[str, Any]) -> int:
        row = fetch_one(
            self.db,
            """
            INSERT INTO dbo.Asociacion
                (CodigoDepartamento, IDcodigoPostal, IDtipoCalle, NombreCalle, NumeroCalle,
                 RazonSocial, Denominacion, IDdepartamento)
            OUTPUT INSERTED.IDasociacion AS IDasociacion
            VALUES
                (:codigo_departamento, :id_codigo_postal, :id_tipo_calle, :nombre_calle, :numero_calle,
                 :razon_social, :denominacion, :id_departamento)
            """,
            payload,
        )
        return row["IDasociacion"]

    def get_vinculo(self, id_socio: int, id_asociacion: int) -> Optional[Dict[str, Any]]:
        return fetch_one(
            self.db,
            """
            SELECT IDsocioAsociacion
            FROM dbo.Socio_Asociacion
            WHERE IDsocio = :id_socio AND IDasociacion = :id_asociacion
            """,
            {"id_socio": id_socio, "id_asociacion": id_asociacion}
        )

    def create_vinculo(self, payload: Dict[str, Any]) -> int:
        row = fetch_one(
            self.db,
            """
            INSERT INTO dbo.Socio_Asociacion (IDsocio, IDasociacion)
            OUTPUT INSERTED.IDsocioAsociacion AS IDsocioAsociacion
            VALUES (:id_socio, :id_asociacion)
            """,
            payload,
        )
        return row["IDsocioAsociacion"]

    def list_vinculos(self) -> List[Dict[str, Any]]:
        return fetch_all(self.db, "SELECT TOP 200 * FROM dbo.Vista_Socios_Asociacion ORDER BY IDsocio DESC")

    def create_socio_validacion(self, id_socio: int, payload: Dict[str, Any]) -> int:
        row = fetch_one(
            self.db,
            """
            INSERT INTO dbo.Proveedor_Validacion (IDsocio, EstadoSunat, EstadoRnp, ScoreRiesgo, Detalles)
            OUTPUT INSERTED.IDvalidacion AS IDvalidacion
            VALUES (:id_socio, :estado_sunat, :estado_rnp, :score_riesgo, :detalles)
            """,
            {**payload, "id_socio": id_socio}
        )
        return row["IDvalidacion"]

    def register_audit_validacion(self, id_validacion: int, descripcion: str) -> None:
        execute(
            self.db,
            """
            INSERT INTO dbo.RRHH_Auditoria (Modulo, Accion, Entidad, EntidadID, Descripcion, Payload)
            VALUES ('Socios', 'INSERT_VALIDACION', 'Proveedor_Validacion', :id_val, :desc, NULL)
            """,
            {"id_val": id_validacion, "desc": descripcion}
        )

    def list_socio_validaciones(self, id_socio: int) -> List[Dict[str, Any]]:
        return fetch_all(
            self.db,
            "SELECT * FROM dbo.Proveedor_Validacion WHERE IDsocio = :id_socio ORDER BY IDvalidacion DESC",
            {"id_socio": id_socio}
        )

    def list_proveedores_score(self) -> List[Dict[str, Any]]:
        return fetch_all(
            self.db,
            """
            SELECT 
                s.IDsocio,
                s.NumeroDocumento,
                CONCAT(s.Nombres, ' ', s.ApellidoPaterno, ' ', s.ApellidoMaterno) AS SupplierName,
                s.Email,
                s.Celular,
                ISNULL(v.EstadoSunat, 'no_validado') AS EstadoSunat,
                ISNULL(v.EstadoRnp, 'no_validado') AS EstadoRnp,
                ISNULL(v.ScoreRiesgo, 'medio') AS ScoreRiesgo,
                v.FechaValidacion,
                v.Detalles AS ValidacionDetalles
            FROM dbo.Socio s
            OUTER APPLY (
                SELECT TOP 1 *
                FROM dbo.Proveedor_Validacion pv
                WHERE pv.IDsocio = s.IDsocio
                ORDER BY pv.IDvalidacion DESC
            ) v
            ORDER BY s.IDsocio DESC
            """
        )
