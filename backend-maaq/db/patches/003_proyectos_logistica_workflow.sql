USE maaq_db;
GO

-- 1. Proyecto_Avance (M4: Control de avance)
IF OBJECT_ID('dbo.Proyecto_Avance', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Proyecto_Avance (
        IDavance int IDENTITY(1,1) NOT NULL,
        IDproyecto int NOT NULL,
        Fecha date NOT NULL,
        Partida varchar(120) NOT NULL,
        Metrado decimal(10,2) NOT NULL,
        PorcentajeCompletado decimal(5,2) NOT NULL,
        Observacion varchar(250) NULL,
        FechaRegistro datetime NOT NULL CONSTRAINT DF_Proyecto_Avance_FechaRegistro DEFAULT (GETDATE()),
        CONSTRAINT PK_Proyecto_Avance PRIMARY KEY CLUSTERED (IDavance ASC),
        CONSTRAINT FK_Proyecto_Avance_Proyecto FOREIGN KEY (IDproyecto) REFERENCES dbo.Proyecto(IDproyecto),
        CONSTRAINT CK_Proyecto_Avance_Metrado CHECK (Metrado >= 0),
        CONSTRAINT CK_Proyecto_Avance_Pct CHECK (PorcentajeCompletado >= 0 AND PorcentajeCompletado <= 100)
    );
END
GO

-- 2. Proyecto_Cambio (M4: Gestión de cambios)
IF OBJECT_ID('dbo.Proyecto_Cambio', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Proyecto_Cambio (
        IDcambio int IDENTITY(1,1) NOT NULL,
        IDproyecto int NOT NULL,
        Tipo varchar(30) NOT NULL, -- 'RFI', 'adicional', 'orden'
        Descripcion varchar(500) NOT NULL,
        MontoAdicional decimal(12,2) NOT NULL CONSTRAINT DF_Proyecto_Cambio_MontoAdicional DEFAULT (0),
        Estado varchar(20) NOT NULL CONSTRAINT DF_Proyecto_Cambio_Estado DEFAULT ('pendiente'), -- 'pendiente', 'aprobado', 'rechazado'
        FechaRegistro datetime NOT NULL CONSTRAINT DF_Proyecto_Cambio_FechaRegistro DEFAULT (GETDATE()),
        CONSTRAINT PK_Proyecto_Cambio PRIMARY KEY CLUSTERED (IDcambio ASC),
        CONSTRAINT FK_Proyecto_Cambio_Proyecto FOREIGN KEY (IDproyecto) REFERENCES dbo.Proyecto(IDproyecto),
        CONSTRAINT CK_Proyecto_Cambio_Tipo CHECK (Tipo IN ('RFI', 'adicional', 'orden')),
        CONSTRAINT CK_Proyecto_Cambio_Estado CHECK (Estado IN ('pendiente', 'aprobado', 'rechazado'))
    );
END
GO

-- 3. Logistica_Requerimiento (M5: Requerimiento de material)
IF OBJECT_ID('dbo.Logistica_Requerimiento', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Logistica_Requerimiento (
        IDrequerimiento int IDENTITY(1,1) NOT NULL,
        IDproyecto int NOT NULL,
        Partida varchar(120) NOT NULL,
        Material varchar(120) NOT NULL,
        Cantidad decimal(10,2) NOT NULL,
        UnidadMedida varchar(20) NOT NULL,
        Estado varchar(20) NOT NULL CONSTRAINT DF_Logistica_Req_Estado DEFAULT ('pendiente'), -- 'pendiente', 'aprobado_erp', 'rechazado'
        FechaRegistro datetime NOT NULL CONSTRAINT DF_Logistica_Req_Fecha DEFAULT (GETDATE()),
        CONSTRAINT PK_Logistica_Requerimiento PRIMARY KEY CLUSTERED (IDrequerimiento ASC),
        CONSTRAINT FK_Logistica_Requerimiento_Proyecto FOREIGN KEY (IDproyecto) REFERENCES dbo.Proyecto(IDproyecto),
        CONSTRAINT CK_Logistica_Requerimiento_Cantidad CHECK (Cantidad > 0),
        CONSTRAINT CK_Logistica_Requerimiento_Estado CHECK (Estado IN ('pendiente', 'aprobado_erp', 'rechazado'))
    );
END
GO

-- 4. Logistica_Recepcion (M5: Recepción en obra)
IF OBJECT_ID('dbo.Logistica_Recepcion', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Logistica_Recepcion (
        IDrecepcion int IDENTITY(1,1) NOT NULL,
        IDrequerimiento int NOT NULL,
        Inspector varchar(80) NOT NULL,
        OrdenCompra varchar(30) NOT NULL,
        GuiaRemision varchar(30) NOT NULL,
        CantidadRecibida decimal(10,2) NOT NULL,
        EstadoCalidad varchar(25) NOT NULL, -- 'conforme', 'no_conforme'
        FechaRecepcion date NOT NULL,
        Observacion varchar(250) NULL,
        FechaRegistro datetime NOT NULL CONSTRAINT DF_Logistica_Rec_Fecha DEFAULT (GETDATE()),
        CONSTRAINT PK_Logistica_Recepcion PRIMARY KEY CLUSTERED (IDrecepcion ASC),
        CONSTRAINT FK_Logistica_Recepcion_Requerimiento FOREIGN KEY (IDrequerimiento) REFERENCES dbo.Logistica_Requerimiento(IDrequerimiento),
        CONSTRAINT CK_Logistica_Recepcion_Cant CHECK (CantidadRecibida >= 0),
        CONSTRAINT CK_Logistica_Recepcion_Calidad CHECK (EstadoCalidad IN ('conforme', 'no_conforme'))
    );
END
GO

-- 5. SST_Registro (Actions available at all times: Gestión SST)
IF OBJECT_ID('dbo.SST_Registro', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.SST_Registro (
        IDsst int IDENTITY(1,1) NOT NULL,
        IDempleado int NOT NULL,
        Tipo varchar(30) NOT NULL, -- 'EPP', 'capacitacion'
        Descripcion varchar(250) NOT NULL,
        Fecha date NOT NULL,
        Estado varchar(20) NOT NULL, -- 'entregado', 'pendiente', 'programado'
        FechaRegistro datetime NOT NULL CONSTRAINT DF_SST_Fecha DEFAULT (GETDATE()),
        CONSTRAINT PK_SST_Registro PRIMARY KEY CLUSTERED (IDsst ASC),
        CONSTRAINT FK_SST_Registro_Empleado FOREIGN KEY (IDempleado) REFERENCES dbo.Empleado(IDempleado),
        CONSTRAINT CK_SST_Registro_Tipo CHECK (Tipo IN ('EPP', 'capacitacion')),
        CONSTRAINT CK_SST_Registro_Estado CHECK (Estado IN ('entregado', 'pendiente', 'programado'))
    );
END
GO

-- 6. Proveedor_Validacion (Actions available at all times: Validar proveedor)
IF OBJECT_ID('dbo.Proveedor_Validacion', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Proveedor_Validacion (
        IDvalidacion int IDENTITY(1,1) NOT NULL,
        IDsocio int NOT NULL, -- Socio is supplier
        EstadoSunat varchar(30) NOT NULL, -- 'activo', 'habido', 'inactivo'
        EstadoRnp varchar(30) NOT NULL, -- 'vigente', 'no_vigente', 'no_registrado'
        ScoreRiesgo varchar(10) NOT NULL, -- 'bajo', 'medio', 'alto'
        FechaValidacion datetime NOT NULL CONSTRAINT DF_Prov_Val_Fecha DEFAULT (GETDATE()),
        Detalles varchar(250) NULL,
        CONSTRAINT PK_Proveedor_Validacion PRIMARY KEY CLUSTERED (IDvalidacion ASC),
        CONSTRAINT FK_Proveedor_Validacion_Socio FOREIGN KEY (IDsocio) REFERENCES dbo.Socio(IDsocio),
        CONSTRAINT CK_Proveedor_Val_Sunat CHECK (EstadoSunat IN ('activo', 'habido', 'inactivo')),
        CONSTRAINT CK_Proveedor_Val_Rnp CHECK (EstadoRnp IN ('vigente', 'no_vigente', 'no_registrado')),
        CONSTRAINT CK_Proveedor_Val_Score CHECK (ScoreRiesgo IN ('bajo', 'medio', 'alto'))
    );
END
GO
