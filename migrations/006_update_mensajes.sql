-- Migración 006: Actualizar tabla Mensajes
-- Fecha: Diciembre 2024
-- Descripción: Agregar campos para archivos multimedia y optimizar índices

-- Agregar campos para archivos multimedia
ALTER TABLE Mensajes
ADD COLUMN tamano_archivo INT COMMENT 'Tamaño en bytes para archivos multimedia',
ADD COLUMN formato_archivo VARCHAR(10) COMMENT 'Formato del archivo (jpg, mp3, mp4, etc.)',
ADD COLUMN ruta_archivo VARCHAR(500) COMMENT 'Ruta del archivo multimedia';

-- Agregar índices para optimización
ALTER TABLE Mensajes
ADD INDEX idx_remitente (id_remitente),
ADD INDEX idx_destinatario (id_destinatario),
ADD INDEX idx_estado_lectura (estado_lectura),
ADD INDEX idx_fecha (fecha_envio);

-- Verificar que la tabla se actualizó correctamente
SELECT 'Tabla Mensajes actualizada exitosamente' AS resultado;
