# 🗄️ Cambios en la Base de Datos - Campo es_admin

## 📋 Resumen Ejecutivo

Se agregó el campo `es_admin` a la tabla `Usuarios` para diferenciar entre usuarios regulares (músicos) y administradores de la plataforma.

---

## ✅ ¿Qué se Cambió?

### Antes
```sql
CREATE TABLE Usuarios (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    correo_electronico VARCHAR(255) UNIQUE NOT NULL,
    contraseña VARCHAR(255) NOT NULL,
    nombre_completo VARCHAR(255) NOT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_ultimo_acceso DATETIME,
    estado_cuenta ENUM('activo', 'suspendido', 'eliminado') DEFAULT 'activo'
);
```

### Después
```sql
CREATE TABLE Usuarios (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    correo_electronico VARCHAR(255) UNIQUE NOT NULL,
    contraseña VARCHAR(255) NOT NULL,
    nombre_completo VARCHAR(255) NOT NULL,
    es_admin BOOLEAN DEFAULT FALSE NOT NULL,  -- ← NUEVO CAMPO
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_ultimo_acceso DATETIME,
    estado_cuenta ENUM('activo', 'suspendido', 'eliminado') DEFAULT 'activo',
    INDEX idx_correo (correo_electronico),
    INDEX idx_es_admin (es_admin),  -- ← NUEVO ÍNDICE
    INDEX idx_estado (estado_cuenta)
);
```

---

## 🎯 ¿Por Qué Este Cambio?

### Problema
No había forma de diferenciar entre:
- **Usuarios regulares** (músicos que usan la plataforma)
- **Administradores** (que gestionan la plataforma)

### Solución
Agregar campo `es_admin`:
- `FALSE` = Usuario regular (músico)
- `TRUE` = Administrador

### Beneficios
1. ✅ **Seguridad**: Control de acceso basado en roles
2. ✅ **Funcionalidad**: Diferentes dashboards según rol
3. ✅ **Escalabilidad**: Fácil agregar más admins
4. ✅ **Auditoría**: Saber quién tiene permisos elevados

---

## 🔧 Cómo Aplicar el Cambio

### Opción 1: Ejecutar Migración (Recomendado)

```bash
# Desde la terminal
mysql -h shinkansen.proxy.rlwy.net -P 25179 -u root -p railway < migrations/001_add_admin_field.sql
```

### Opción 2: Ejecutar SQL Manualmente

```sql
-- 1. Agregar columna
ALTER TABLE Usuarios 
ADD COLUMN es_admin BOOLEAN DEFAULT FALSE NOT NULL
AFTER nombre_completo;

-- 2. Crear índice
CREATE INDEX idx_es_admin ON Usuarios(es_admin);

-- 3. Verificar
DESCRIBE Usuarios;
```

### Opción 3: Desde MySQL Workbench

1. Conectar a Railway
2. Seleccionar base de datos `railway`
3. Ejecutar el SQL del Opción 2
4. Verificar con `DESCRIBE Usuarios;`

---

## 👤 Crear Primer Administrador

### Paso 1: Registrar Usuario Normal

Ir a `http://localhost:3000/register.html` y crear cuenta con:
- Email: `admin@jamconnect.com`
- Nombre: `Administrador Principal`
- Contraseña: `Admin123!`

### Paso 2: Promover a Administrador

```sql
UPDATE Usuarios 
SET es_admin = TRUE 
WHERE correo_electronico = 'admin@jamconnect.com';
```

### Paso 3: Verificar

```sql
SELECT id_usuario, correo_electronico, nombre_completo, es_admin 
FROM Usuarios 
WHERE correo_electronico = 'admin@jamconnect.com';
```

Debería mostrar:
```
+------------+----------------------+------------------------+----------+
| id_usuario | correo_electronico   | nombre_completo        | es_admin |
+------------+----------------------+------------------------+----------+
|          1 | admin@jamconnect.com | Administrador Principal|        1 |
+------------+----------------------+------------------------+----------+
```

### Paso 4: Probar Login

1. Ir a `http://localhost:3000/login.html`
2. Ingresar credenciales del admin
3. Debería redirigir a `dashboard.html` (panel de admin)

---

## 🔄 Impacto en el Código

### Backend

#### authController.js
```javascript
// ANTES
const token = jwt.sign(
  { 
    id: user.id_usuario,
    email: user.correo_electronico
  },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// DESPUÉS
const token = jwt.sign(
  { 
    id: user.id_usuario,
    email: user.correo_electronico,
    isAdmin: user.es_admin  // ← AGREGADO
  },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);
```

#### middlewares/auth.js
```javascript
// NUEVO MIDDLEWARE
const verifyAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ 
      message: 'Acceso denegado. Se requieren permisos de administrador.' 
    });
  }
  next();
};

module.exports = { verifyToken, verifyAdmin };
```

#### routes/usuarios.js
```javascript
// Ruta solo para admins
router.get('/admin/users', 
  verifyToken,      // Verificar que esté autenticado
  verifyAdmin,      // Verificar que sea admin
  usuarioController.getAllUsers
);
```

### Frontend

#### login.js
```javascript
// ANTES
if (response.ok) {
  window.location.href = 'dashboard.html';
}

// DESPUÉS
if (response.ok) {
  const data = await response.json();
  
  // Redirigir según rol
  if (data.user.isAdmin) {
    window.location.href = 'dashboard.html';  // Admin
  } else {
    window.location.href = 'user-dashboard.html';  // Usuario
  }
}
```

#### dashboard.html (Admin)
```javascript
// Verificar que el usuario sea admin
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (!user || !user.isAdmin) {
  alert('Acceso denegado. Solo administradores.');
  window.location.href = 'login.html';
}
```

#### user-dashboard.html (Usuario)
```javascript
// Verificar que el usuario NO sea admin
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

if (user && user.isAdmin) {
  // Redirigir admins a su dashboard
  window.location.href = 'dashboard.html';
}
```

---

## 📊 Queries Útiles

### Ver Todos los Administradores
```sql
SELECT id_usuario, correo_electronico, nombre_completo, fecha_registro
FROM Usuarios 
WHERE es_admin = TRUE 
  AND estado_cuenta = 'activo';
```

### Ver Todos los Usuarios Regulares
```sql
SELECT id_usuario, correo_electronico, nombre_completo, fecha_registro
FROM Usuarios 
WHERE es_admin = FALSE 
  AND estado_cuenta = 'activo';
```

### Contar por Rol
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

### Promover Usuario a Admin
```sql
UPDATE Usuarios 
SET es_admin = TRUE 
WHERE id_usuario = ?;
```

### Degradar Admin a Usuario
```sql
UPDATE Usuarios 
SET es_admin = FALSE 
WHERE id_usuario = ?;
```

---

## ✅ Checklist de Implementación

### Base de Datos
- [ ] Aplicar migración `001_add_admin_field.sql`
- [ ] Verificar que el campo existe: `DESCRIBE Usuarios;`
- [ ] Verificar que el índice existe: `SHOW INDEX FROM Usuarios;`
- [ ] Crear primer usuario administrador
- [ ] Probar query de búsqueda de admins

### Backend
- [ ] Actualizar `authController.js` para incluir `isAdmin` en token
- [ ] Crear middleware `verifyAdmin` en `middlewares/auth.js`
- [ ] Proteger rutas de admin con `verifyAdmin`
- [ ] Actualizar modelo `Usuario.js` si es necesario
- [ ] Probar endpoint de login con admin
- [ ] Probar endpoint de login con usuario regular
- [ ] Probar acceso a ruta protegida de admin

### Frontend
- [ ] Actualizar `login.js` para redirigir según rol
- [ ] Agregar verificación de rol en `dashboard.html`
- [ ] Agregar verificación de rol en `user-dashboard.html`
- [ ] Probar flujo completo: registro → login → redirección
- [ ] Probar que usuario regular no puede acceder a dashboard admin
- [ ] Probar que admin puede acceder a ambos dashboards

### Documentación
- [x] Actualizar `jamconnect_db.sql`
- [x] Crear `migrations/001_add_admin_field.sql`
- [x] Crear `DATABASE_SCHEMA.md`
- [x] Actualizar `GUIA_COMPLETA_PROYECTO.md`
- [x] Crear `CAMBIOS_BASE_DATOS.md`

---

## 🚨 Problemas Comunes

### Problema 1: "Unknown column 'es_admin'"

**Causa**: La migración no se aplicó
**Solución**: Ejecutar `migrations/001_add_admin_field.sql`

### Problema 2: Todos los usuarios son admin

**Causa**: El default se aplicó incorrectamente
**Solución**:
```sql
UPDATE Usuarios SET es_admin = FALSE;
UPDATE Usuarios SET es_admin = TRUE WHERE correo_electronico = 'admin@jamconnect.com';
```

### Problema 3: No puedo acceder al dashboard de admin

**Causa**: El usuario no tiene `es_admin = TRUE`
**Solución**:
```sql
UPDATE Usuarios SET es_admin = TRUE WHERE correo_electronico = 'tu_email@example.com';
```

### Problema 4: El token no incluye isAdmin

**Causa**: El backend no se actualizó
**Solución**: Verificar que `authController.js` incluya `isAdmin` en el token

---

## 📚 Archivos Relacionados

### Creados/Modificados
- ✅ `jamconnect_db.sql` - Esquema actualizado
- ✅ `migrations/001_add_admin_field.sql` - Script de migración
- ✅ `DATABASE_SCHEMA.md` - Documentación completa de BD
- ✅ `CAMBIOS_BASE_DATOS.md` - Este archivo
- ✅ `GUIA_COMPLETA_PROYECTO.md` - Guía actualizada

### Por Modificar
- ⏳ `src/controllers/authController.js` - Incluir isAdmin en token
- ⏳ `src/middlewares/auth.js` - Agregar verifyAdmin
- ⏳ `src/models/Usuario.js` - Actualizar modelo si es necesario
- ⏳ `src/public/js/login.js` - Redirigir según rol
- ⏳ `src/public/dashboard.html` - Verificar rol admin
- ⏳ `src/public/user-dashboard.html` - Verificar rol usuario

---

## 🎯 Próximos Pasos

1. **Aplicar migración en Railway**
   ```bash
   mysql -h shinkansen.proxy.rlwy.net -P 25179 -u root -p railway < migrations/001_add_admin_field.sql
   ```

2. **Crear usuario administrador inicial**
   - Registrarse en la app
   - Promover a admin con SQL

3. **Actualizar código backend**
   - authController.js
   - middlewares/auth.js
   - Proteger rutas de admin

4. **Actualizar código frontend**
   - login.js (redirección)
   - Verificaciones de rol en dashboards

5. **Probar flujo completo**
   - Login como admin → dashboard.html
   - Login como usuario → user-dashboard.html
   - Intentar acceder a rutas protegidas

---

**Fecha de Cambio**: Noviembre 2024
**Versión**: 1.1.0
**Estado**: ✅ Documentado, ⏳ Pendiente de aplicar

