from app.core.database import SessionLocal
from sqlalchemy import text

def create_table():
    db = SessionLocal()
    query = text("""
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Obra' AND xtype='U')
    CREATE TABLE dbo.Obra (
        IDobra INT IDENTITY(1,1) PRIMARY KEY,
        IDproyecto INT NULL,
        Ubicacion VARCHAR(255) NULL,
        FechaMovilizacion DATE NULL,
        FechaEntregaEstimada DATE NULL,
        JefeProyecto VARCHAR(150) NULL,
        ResidenteObra VARCHAR(150) NULL,
        SupervisorObra VARCHAR(150) NULL,
        MaestroObra VARCHAR(150) NULL,
        AvanceFisico DECIMAL(5,2) NULL,
        ValorizacionActual DECIMAL(18,2) NULL,
        EstadoInventario VARCHAR(100) NULL,
        EstadoOperativo VARCHAR(100) NULL,
        FOREIGN KEY (IDproyecto) REFERENCES dbo.Proyecto(IDproyecto)
    );
    """)
    db.execute(query)
    db.commit()
    db.close()
    print("Table created successfully")

if __name__ == "__main__":
    create_table()
