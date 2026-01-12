-- Migración 003: Crear tabla Pagos
-- Fecha: Diciembre 2024
-- Descripción: Tabla para almacenar transacciones de pago

CREATE TABLE IF NOT EXISTS Pagos (
    id_pago INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    
    -- Información del pago
    monto DECIMAL(10, 2) NOT NULL COMMENT 'Monto del pago',
    moneda VARCHAR(3) DEFAULT 'MXN' COMMENT 'Código de moneda (MXN, USD, etc.)',
    metodo_pago ENUM('paypal', 'mercadopago', 'tarjeta', 'transferencia') NOT NULL COMMENT 'Método de pago utilizado',
    
    -- Estado del pago
    estado ENUM('pendiente', 'completado', 'fallido', 'cancelado', 'reembolsado') DEFAULT 'pendiente' COMMENT 'Estado actual del pago',
    
    -- IDs de transacciones externas
    id_transaccion_externa VARCHAR(255) COMMENT 'ID de transacción del proveedor de pago',
    id_orden_externa VARCHAR(255) COMMENT 'ID de orden del proveedor de pago',
    
    -- Detalles adicionales
    descripcion TEXT COMMENT 'Descripción del pago',
    metadata JSON COMMENT 'Información adicional en formato JSON',
    
    -- Información de respuesta del proveedor
    respuesta_proveedor JSON COMMENT 'Respuesta completa del proveedor de pago',
    codigo_error VARCHAR(50) COMMENT 'Código de error si el pago falló',
    mensaje_error TEXT COMMENT 'Mensaje de error si el pago falló',
    
    -- Timestamps
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación del pago',
    fecha_completado DATETIME COMMENT 'Fecha en que se completó el pago',
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Claves foráneas
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE,
    
    -- Índices
    INDEX idx_usuario (id_usuario),
    INDEX idx_estado (estado),
    INDEX idx_metodo_pago (metodo_pago),
    INDEX idx_transaccion_externa (id_transaccion_externa),
    INDEX idx_fecha_creacion (fecha_creacion),
    INDEX idx_fecha_completado (fecha_completado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Registro de transacciones de pago';

-- Verificar que la tabla se creó correctamente
SELECT 'Tabla Pagos creada exitosamente' AS resultado;
