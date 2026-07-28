from app.core.database import SessionLocal
from app.schemas.proyectos import ProyectoCreate
from app.services.proyectos import create_proyecto
from datetime import date
from decimal import Decimal

def main():
    db = SessionLocal()
    
    obras_mock = [
        {
            "id_sector": 1,
            "id_tipo_edificacion": 1,
            "nombre": "Plaza Civica MAAQ",
            "objetivo": "Construccion de la Plaza Civica principal",
            "presupuesto": Decimal("1500000.00"),
            "jefe_proyecto": "Carlos Mendoza",
            "historial_descripcion": "Inicio de proyecto",
            "fecha_actualizacion": date.today(),
            "id_tipo_estado": 4
        },
        {
            "id_sector": 2,
            "id_tipo_edificacion": 4,
            "nombre": "Centro Comercial del Sur",
            "objetivo": "Remodelacion del CC del Sur",
            "presupuesto": Decimal("3200000.00"),
            "jefe_proyecto": "Ana Castillo",
            "historial_descripcion": "Inicio de proyecto",
            "fecha_actualizacion": date.today(),
            "id_tipo_estado": 4
        },
        {
            "id_sector": 3,
            "id_tipo_edificacion": 7,
            "nombre": "Almacen Central de Equipos",
            "objetivo": "Ampliacion de almacenes logisitos",
            "presupuesto": Decimal("850000.00"),
            "jefe_proyecto": "Jose Perez",
            "historial_descripcion": "Inicio de proyecto",
            "fecha_actualizacion": date.today(),
            "id_tipo_estado": 4
        }
    ]

    for obra in obras_mock:
        payload = ProyectoCreate(**obra)
        try:
            create_proyecto(db, payload)
            print(f"Added obra: {obra['nombre']}")
        except Exception as e:
            print(f"Error adding {obra['nombre']}: {e}")

    db.close()
    print("Done")

if __name__ == "__main__":
    main()
