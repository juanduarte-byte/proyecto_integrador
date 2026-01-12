-- Migración 002: Crear tabla Configuraciones
-- Fecha: Diciembre 2024
-- Descripción: Tabla para almacenar preferencias y configuraciones de usuario

CREATE TABLE IF NOT EXISTS Configuraciones (
    id_configuracion INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL UNIQUE,
    
    -- Notificaciones
    notificaciones_email BOOLEAN DEFAULT TRUE COMMENT 'Recibir notificaciones por email',
    notificaciones_push BOOLEAN DEFAULT TRUE COMMENT 'Recibir notificaciones push',
    notificaciones_mensajes BOOLEAN DEFAULT TRUE COMMENT 'Notificar nuevos mensajes',
    notificaciones_eventos BOOLEAN DEFAULT TRUE COMMENT 'Notificar eventos',
    
    -- Privacidad
    perfil_visible ENUM('publico', 'privado', 'solo_contactos') DEFAULT 'publico' COMMENT 'Visibilidad del perfil',
    mostrar_email BOOLEAN DEFAULT FALSE COMMENT 'Mostrar email en perfil público',
    permitir_mensajes ENUM('todos', 'solo_contactos', 'nadie') DEFAULT 'todos' COMMENT 'Quién puede enviar mensajes',
    
    -- Preferencias
    idioma VARCHAR(10) DEFAULT 'es' COMMENT 'Código de idioma (es, en, fr, etc.)',
    tema ENUM('claro', 'oscuro', 'auto') DEFAULT 'auto' COMMENT 'Tema de la interfaz',
    zona_horaria VARCHAR(50) DEFAULT 'America/Mexico_City' COMMENT 'Zona horaria del usuario',
    
    -- Timestamps
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Claves foráneas
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE,
    
    -- Índices
    INDEX idx_usuario (id_usuario),
    INDEX idx_perfil_visible (perfil_visible),
    INDEX idx_permitir_mensajes (permitir_mensajes)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Configuraciones y preferencias de usuario';

-- Verificar que la tabla se creó correctamente
SELECT 'Tabla Configuraciones creada exitosamente' AS resultado;
