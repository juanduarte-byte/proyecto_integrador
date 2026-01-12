-- Migración: Agregar campo es_admin a la tabla Usuarios
-- Fecha: Noviembre 2024
-- Descripción: Permite diferenciar entre usuarios regulares y administradores

-- Agregar columna es_admin
ALTER TABLE Usuarios 
ADD COLUMN es_admin BOOLEAN DEFAULT FALSE NOT NULL
AFTER estado_cuenta;

-- Crear índice para búsquedas rápidas de admins
CREATE INDEX idx_es_admin ON Usuarios(es_admin);

-- Crear un usuario administrador por defecto (opcional)
-- Contraseña: Admin123! (hasheada con bcrypt)
INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin) 
VALUES (
    'admin@jamconnect.com',
    '$2b$10$YourHashedPasswordHere',  -- Cambiar por hash real
    'Administrador Principal',
    TRUE
);

-- Verificar que se agregó correctamente
SELECT id_usuario, correo_electronico, nombre_completo, es_admin 
FROM Usuarios 
WHERE es_admin = TRUE;
