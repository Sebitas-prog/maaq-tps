from app.core.database import SessionLocal
from app.services.catalogos import create_catalog_item, list_catalog

def main():
    db = SessionLocal()
    
    # 1. Sector
    sectores = [
        "Residencial", "Comercial", "Industrial", "Público", "Privado"
    ]
    existing = {x["label"] for x in list_catalog(db, "tipo-sector")}
    for s in sectores:
        if s not in existing:
            create_catalog_item(db, "tipo-sector", {"Sector": s})
            print(f"Added sector: {s}")

    # 2. Tipo de Edificacion
    edificaciones = [
        "Obra general", "Vivienda unifamiliar", "Vivienda multifamiliar",
        "Local comercial", "Retail", "Planta industrial", "Almacén",
        "Infraestructura educativa", "Infraestructura de salud",
        "Obras de saneamiento", "Obras viales"
    ]
    existing = {x["label"] for x in list_catalog(db, "tipo-edificacion")}
    for e in edificaciones:
        if e not in existing:
            create_catalog_item(db, "tipo-edificacion", {"TipoEdificacion": e})
            print(f"Added edificacion: {e}")
            
    # 3. Estado
    estados = [
        "En Licitación", "En Evaluación", "Planificación", "Activo",
        "En Ejecución", "Paralizado", "Suspendido", "Finalizado", "Liquidado"
    ]
    existing = {x["label"] for x in list_catalog(db, "tipo-estado")}
    for est in estados:
        if est not in existing:
            create_catalog_item(db, "tipo-estado", {"Estado": est})
            print(f"Added estado: {est}")
            
    db.commit()
    db.close()
    print("Done")

if __name__ == "__main__":
    main()
