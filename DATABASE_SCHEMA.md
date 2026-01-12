# 🗄️ JAMConnect - Esquema de Base de Datos

## 📋 Índice
1. [Resumen](#resumen)
2. [Tabla Usuarios](#tabla-usuarios)
3. [Cambios Recientes](#cambios-recientes)
4. [Migraciones](#migraciones)
5. [Roles y Permisos](#roles-y-permisos)
6. [Queries Comunes](#queries-comunes)

---

## 📊 Resumen

**Base de Datos**: MySQL 8.0+
**Hosting**: Railway
**Tablas**: 13
**Relaciones**: 8 N:M, 15 1:N

### Conexión
```env
MYSQLHOST=shinkansen.proxy.rlwy.net
MYSQLUSER=root
MYSQLPASSWORD=eQFMNcbqiTVfnzCJEsbidsSziAwZKPkm
MYSQLDATABASE=railway
MYSQLPORT=25179
```

---

## 👤 Tabla Usuarios

### Estructura Actualizada

```sql
CREATE TABLE Usuarios (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    correo_electronico VARCHAR(255) UNIQUE NOT NULL,
    contraseña VARCHAR(255) NOT NULL,
    nombre_completo VARCHAR(255) NOT NULL,
    es_admin BOOLEAN DEFAULT FALSE NOT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_ultimo_acceso DATETIME,
    estado_cuenta ENUM('activo', 'suspendido', 'eliminado') DEFAULT 'activo',
    INDEX idx_correo (correo_electronico),
    INDEX idx_es_admin (es_admin),
    INDEX idx_estado (estado_cuenta)
);
```

### Campos

| Campo | Tipo | Descripción | Restricciones |
|-------|------|-------------|---------------|
| **id_usuario** | INT | Identificador único | PRIMARY KEY, AUTO_INCREMENT |
| **correo_electronico** | VARCHAR(255) | Email del usuario | UNIQUE, NOT NULL, Índice |
| **contraseña** | VARCHAR(255) | Hash bcrypt de la contraseña | NOT NULL |
| **nombre_completo** | VARCHAR(255) | Nombre completo del usuario | NOT NULL |
| **es_admin** | BOOLEAN | Indica si es administrador | DEFAULT FALSE, NOT NULL, Índice |
| **fecha_registro** | DATETIME | Fecha de creación de cuenta | DEFAULT CURRENT_TIMESTAMP |
| **fecha_ultimo_acceso** | DATETIME | Última vez que inició sesión | NULL permitido |
| **estado_cuenta** | ENUM | Estado de la cuenta | 'activo', 'suspendido', 'eliminado', Índice |

### Índices

```sql
-- Índice en correo_electronico (para login rápido)
CREATE INDEX idx_correo ON Usuarios(correo_electronico);

-- Índice en es_admin (para filtrar admins)
CREATE INDEX idx_es_admin ON Usuarios(es_admin);

-- Índice en estado_cuenta (para filtrar por estado)
CREATE INDEX idx_estado ON Usuarios(estado_cuenta);
```

### Ejemplos de Datos

```sql
-- Usuario Regular
INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin) 
VALUES (
    'musico@example.com',
    '$2b$10$hashedPasswordHere',
    'Juan Pérez',
    FALSE
);

-- Usuario Administrador
INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin) 
VALUES (
    'admin@jamconnect.com',
    '$2b$10$hashedPasswordHere',
    'Administrador Principal',
    TRUE
);
```

---

## 🆕 Cambios Recientes

### Migración 001: Campo es_admin (Noviembre 2024)

#### ¿Qué se agregó?
- Campo `es_admin` de tipo BOOLEAN
- Valor por defecto: FALSE
- Índice para búsquedas rápidas

#### ¿Por qué?
Para diferenciar entre:
- **Usuarios Regulares** (músicos): `es_admin = FALSE`
- **Administradores**: `es_admin = TRUE`

#### Impacto en el Sistema

**Backend**:
```javascript
// authController.js - Login
const user = await Usuario.findByEmail(email);

// Generar token con rol
const token = jwt.sign(
  { 
    id: user.id_usuario,
    email: user.correo_electronico,
    isAdmin: user.es_admin  // ← Campo agregado
  },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);
```

**Frontend**:
```javascript
// login.js - Redirección según rol
const userData = await response.json();

if (userData.user.isAdmin) {
  window.location.href = 'dashboard.html';  // Admin
} else {
  window.location.href = 'user-dashboard.html';  // Usuario
}
```

**Middleware**:
```javascript
// middlewares/auth.js
const verifyAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ 
      message: 'Acceso denegado. Se requieren permisos de administrador.' 
    });
  }
  next();
};
```

---

## 🔄 Migraciones

### Cómo Aplicar la Migración

#### Opción 1: Desde MySQL CLI
```bash
mysql -h shinkansen.proxy.rlwy.net -P 25179 -u root -p railway < migrations/001_add_admin_field.sql
```

#### Opción 2: Desde MySQL Workbench
1. Conectar a Railway
2. Abrir `migrations/001_add_admin_field.sql`
3. Ejecutar el script

#### Opción 3: Desde el Código (Node.js)
```javascript
const fs = require('fs');
const pool = require('./src/config/db');

async function runMigration() {
  const sql = fs.readFileSync('./migrations/001_add_admin_field.sql', 'utf8');
  
  try {
    await pool.query(sql);
    console.log('✅ Migración aplicada exitosamente');
  } catch (error) {
    console.error('❌ Error en migración:', error);
  }
}

runMigration();
```

### Verificar Migración

```sql
-- Ver estructura de la tabla
DESCRIBE Usuarios;

-- Ver índices
SHOW INDEX FROM Usuarios;

-- Contar usuarios por rol
SELECT 
  es_admin,
  COUNT(*) as total,
  CASE 
    WHEN es_admin = TRUE THEN 'Administradores'
    ELSE 'Usuarios Regulares'
  END as rol
FROM Usuarios
GROUP BY es_admin;
```

---

## 🔐 Roles y Permisos

### Tipos de Usuario

#### 1. Usuario Regular (es_admin = FALSE)

**Permisos**:
- ✅ Ver y editar su propio perfil
- ✅ Buscar otros músicos
- ✅ Enviar y recibir mensajes
- ✅ Crear y participar en eventos
- ✅ Dejar referencias
- ✅ Bloquear usuarios
- ✅ Reportar contenido

**Restricciones**:
- ❌ No puede acceder al panel de administración
- ❌ No puede modificar perfiles de otros
- ❌ No puede eliminar contenido de otros
- ❌ No puede ver estadísticas globales
- ❌ No puede gestionar catálogos

#### 2. Administrador (es_admin = TRUE)

**Permisos**:
- ✅ Todo lo que puede un usuario regular
- ✅ Acceder al panel de administración
- ✅ Gestionar todos los usuarios
- ✅ Moderar contenido
- ✅ Ver estadísticas globales
- ✅ Gestionar catálogos (instrumentos, géneros)
- ✅ Revisar y gestionar reportes
- ✅ Suspender o eliminar cuentas
- ✅ Ver logs de auditoría

### Implementación en el Backend

```javascript
// routes/usuarios.js
const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

// Ruta pública
router.get('/public', (req, res) => {
  res.json({ message: 'Ruta pública' });
});

// Ruta protegida (cualquier usuario autenticado)
router.get('/profile', verifyToken, (req, res) => {
  res.json({ user: req.user });
});

// Ruta de admin (solo administradores)
router.get('/admin/users', verifyToken, verifyAdmin, (req, res) => {
  // Solo accesible para es_admin = TRUE
  res.json({ message: 'Lista de usuarios' });
});

module.exports = router;
```



---

## 📝 Queries Comunes

### Gestión de Usuarios

#### Crear Usuario Regular
```sql
INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin) 
VALUES (
    'nuevo@example.com',
    '$2b$10$hashedPassword',
    'Nuevo Usuario',
    FALSE
);
```

#### Crear Administrador
```sql
INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin) 
VALUES (
    'admin@example.com',
    '$2b$10$hashedPassword',
    'Nuevo Admin',
    TRUE
);
```

#### Promover Usuario a Admin
```sql
UPDATE Usuarios 
SET es_admin = TRUE 
WHERE id_usuario = 123;
```

#### Degradar Admin a Usuario Regular
```sql
UPDATE Usuarios 
SET es_admin = FALSE 
WHERE id_usuario = 456;
```

#### Buscar Usuario por Email
```sql
SELECT id_usuario, correo_electronico, nombre_completo, es_admin, estado_cuenta
FROM Usuarios 
WHERE correo_electronico = 'user@example.com';
```

#### Listar Todos los Administradores
```sql
SELECT id_usuario, correo_electronico, nombre_completo, fecha_registro
FROM Usuarios 
WHERE es_admin = TRUE 
  AND estado_cuenta = 'activo'
ORDER BY fecha_registro DESC;
```

#### Listar Usuarios Regulares Activos
```sql
SELECT id_usuario, correo_electronico, nombre_completo, fecha_registro
FROM Usuarios 
WHERE es_admin = FALSE 
  AND estado_cuenta = 'activo'
ORDER BY fecha_ultimo_acceso DESC;
```

#### Contar Usuarios por Rol
```sql
SELECT 
  CASE 
    WHEN es_admin = TRUE THEN 'Administradores'
    ELSE 'Usuarios Regulares'
  END as rol,
  COUNT(*) as total
FROM Usuarios
WHERE estado_cuenta = 'activo'
GROUP BY es_admin;
```

#### Estadísticas de Usuarios
```sql
SELECT 
  COUNT(*) as total_usuarios,
  SUM(CASE WHEN es_admin = TRUE THEN 1 ELSE 0 END) as total_admins,
  SUM(CASE WHEN es_admin = FALSE THEN 1 ELSE 0 END) as total_regulares,
  SUM(CASE WHEN estado_cuenta = 'activo' THEN 1 ELSE 0 END) as activos,
  SUM(CASE WHEN estado_cuenta = 'suspendido' THEN 1 ELSE 0 END) as suspendidos,
  SUM(CASE WHEN estado_cuenta = 'eliminado' THEN 1 ELSE 0 END) as eliminados
FROM Usuarios;
```

### Autenticación

#### Verificar Credenciales (Login)
```sql
SELECT 
  id_usuario, 
  correo_electronico, 
  contraseña, 
  nombre_completo, 
  es_admin,
  estado_cuenta
FROM Usuarios 
WHERE correo_electronico = ? 
  AND estado_cuenta = 'activo';
```

#### Actualizar Último Acceso
```sql
UPDATE Usuarios 
SET fecha_ultimo_acceso = NOW() 
WHERE id_usuario = ?;
```

#### Verificar si Email Existe
```sql
SELECT COUNT(*) as existe 
FROM Usuarios 
WHERE correo_electronico = ?;
```

### Gestión de Estado

#### Suspender Usuario
```sql
UPDATE Usuarios 
SET estado_cuenta = 'suspendido' 
WHERE id_usuario = ?;
```

#### Reactivar Usuario
```sql
UPDATE Usuarios 
SET estado_cuenta = 'activo' 
WHERE id_usuario = ?;
```

#### Eliminar Usuario (Soft Delete)
```sql
UPDATE Usuarios 
SET estado_cuenta = 'eliminado' 
WHERE id_usuario = ?;
```

#### Eliminar Usuario (Hard Delete)
```sql
-- CUIDADO: Esto eliminará en cascada todos los datos relacionados
DELETE FROM Usuarios 
WHERE id_usuario = ?;
```

### Reportes y Análisis

#### Usuarios Registrados por Mes
```sql
SELECT 
  DATE_FORMAT(fecha_registro, '%Y-%m') as mes,
  COUNT(*) as nuevos_usuarios,
  SUM(CASE WHEN es_admin = TRUE THEN 1 ELSE 0 END) as nuevos_admins
FROM Usuarios
GROUP BY DATE_FORMAT(fecha_registro, '%Y-%m')
ORDER BY mes DESC;
```

#### Usuarios Más Activos (por último acceso)
```sql
SELECT 
  id_usuario,
  nombre_completo,
  correo_electronico,
  fecha_ultimo_acceso,
  DATEDIFF(NOW(), fecha_ultimo_acceso) as dias_inactivo
FROM Usuarios
WHERE estado_cuenta = 'activo'
  AND fecha_ultimo_acceso IS NOT NULL
ORDER BY fecha_ultimo_acceso DESC
LIMIT 10;
```

#### Usuarios Inactivos (más de 30 días)
```sql
SELECT 
  id_usuario,
  nombre_completo,
  correo_electronico,
  fecha_ultimo_acceso,
  DATEDIFF(NOW(), fecha_ultimo_acceso) as dias_inactivo
FROM Usuarios
WHERE estado_cuenta = 'activo'
  AND (
    fecha_ultimo_acceso IS NULL 
    OR DATEDIFF(NOW(), fecha_ultimo_acceso) > 30
  )
ORDER BY fecha_ultimo_acceso ASC;
```

---

## 🔧 Mantenimiento

### Backup de Tabla Usuarios

```bash
# Backup completo
mysqldump -h shinkansen.proxy.rlwy.net -P 25179 -u root -p railway Usuarios > usuarios_backup_$(date +%Y%m%d).sql

# Backup solo estructura
mysqldump -h shinkansen.proxy.rlwy.net -P 25179 -u root -p railway Usuarios --no-data > usuarios_estructura.sql

# Backup solo datos
mysqldump -h shinkansen.proxy.rlwy.net -P 25179 -u root -p railway Usuarios --no-create-info > usuarios_datos.sql
```

### Restaurar Backup

```bash
mysql -h shinkansen.proxy.rlwy.net -P 25179 -u root -p railway < usuarios_backup_20241120.sql
```

### Optimizar Tabla

```sql
-- Analizar tabla
ANALYZE TABLE Usuarios;

-- Optimizar tabla
OPTIMIZE TABLE Usuarios;

-- Ver estadísticas de índices
SHOW INDEX FROM Usuarios;
```

### Verificar Integridad

```sql
-- Verificar usuarios sin perfil
SELECT u.id_usuario, u.nombre_completo, u.correo_electronico
FROM Usuarios u
LEFT JOIN Perfiles p ON u.id_usuario = p.id_usuario
WHERE p.id_perfil IS NULL
  AND u.estado_cuenta = 'activo';

-- Verificar emails duplicados (no debería haber)
SELECT correo_electronico, COUNT(*) as duplicados
FROM Usuarios
GROUP BY correo_electronico
HAVING COUNT(*) > 1;

-- Verificar contraseñas vacías (no debería haber)
SELECT id_usuario, correo_electronico
FROM Usuarios
WHERE contraseña IS NULL OR contraseña = '';
```

---

## 🚨 Troubleshooting

### Problema: No puedo iniciar sesión como admin

**Solución 1**: Verificar que el usuario tiene es_admin = TRUE
```sql
SELECT id_usuario, correo_electronico, es_admin 
FROM Usuarios 
WHERE correo_electronico = 'tu_email@example.com';
```

**Solución 2**: Promover usuario a admin
```sql
UPDATE Usuarios 
SET es_admin = TRUE 
WHERE correo_electronico = 'tu_email@example.com';
```

### Problema: El campo es_admin no existe

**Solución**: Aplicar la migración
```bash
mysql -h shinkansen.proxy.rlwy.net -P 25179 -u root -p railway < migrations/001_add_admin_field.sql
```

### Problema: Todos los usuarios son admin

**Solución**: Resetear campo es_admin
```sql
-- Poner todos como usuarios regulares
UPDATE Usuarios SET es_admin = FALSE;

-- Promover solo los admins reales
UPDATE Usuarios 
SET es_admin = TRUE 
WHERE correo_electronico IN (
  'admin@jamconnect.com',
  'otro_admin@example.com'
);
```

### Problema: No puedo conectarme a Railway

**Solución 1**: Verificar credenciales en .env
```env
MYSQLHOST=shinkansen.proxy.rlwy.net
MYSQLUSER=root
MYSQLPASSWORD=eQFMNcbqiTVfnzCJEsbidsSziAwZKPkm
MYSQLDATABASE=railway
MYSQLPORT=25179
```

**Solución 2**: Verificar conexión desde terminal
```bash
mysql -h shinkansen.proxy.rlwy.net -P 25179 -u root -p
# Ingresar contraseña: eQFMNcbqiTVfnzCJEsbidsSziAwZKPkm
```

**Solución 3**: Verificar que Railway no esté en mantenimiento
- Ir a https://railway.app/
- Revisar status del servicio

---

## 📚 Referencias

### Documentos Relacionados
- `jamconnect_db.sql` - Esquema completo de la base de datos
- `migrations/001_add_admin_field.sql` - Migración del campo es_admin
- `GUIA_COMPLETA_PROYECTO.md` - Documentación completa del proyecto
- `src/models/Usuario.js` - Modelo de Usuario en el backend
- `src/controllers/authController.js` - Controlador de autenticación

### Enlaces Útiles
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Railway Documentation](https://docs.railway.app/)
- [Bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [JWT Documentation](https://jwt.io/)

---

## ✅ Checklist de Implementación

### Backend
- [x] Actualizar esquema SQL con campo es_admin
- [x] Crear migración 001_add_admin_field.sql
- [x] Actualizar modelo Usuario.js
- [x] Modificar authController.js para incluir isAdmin en token
- [x] Crear middleware verifyAdmin
- [x] Proteger rutas de admin con middleware
- [ ] Aplicar migración en Railway
- [ ] Crear usuario admin inicial
- [ ] Probar login como admin
- [ ] Probar login como usuario regular

### Frontend
- [x] Actualizar login.js para redirigir según rol
- [x] Actualizar register.js (usuarios nuevos son regulares por defecto)
- [x] Crear dashboard.html para admins
- [x] Crear user-dashboard.html para usuarios
- [ ] Agregar verificación de rol en cada dashboard
- [ ] Mostrar/ocultar opciones según rol
- [ ] Probar flujo completo de autenticación

### Base de Datos
- [x] Crear script de migración
- [x] Agregar índices necesarios
- [x] Documentar cambios
- [ ] Aplicar migración en Railway
- [ ] Crear backup antes de migración
- [ ] Verificar integridad después de migración
- [ ] Crear usuario admin de prueba

### Documentación
- [x] Actualizar jamconnect_db.sql
- [x] Crear DATABASE_SCHEMA.md
- [x] Actualizar GUIA_COMPLETA_PROYECTO.md
- [x] Documentar queries comunes
- [x] Crear guía de troubleshooting

---

**Fin del Documento de Esquema de Base de Datos**

*Última actualización: Noviembre 2024*
*Versión: 1.1.0*

