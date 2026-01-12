# 🔐 Credenciales de Administradores - JAMConnect

## ⚠️ INFORMACIÓN CONFIDENCIAL

**Fecha de creación:** Diciembre 1, 2025  
**Entorno:** Desarrollo/Producción

---

## 👥 Administradores del Sistema

### 1. Yeng Lee
- **Email:** `yenglee2006@gmail.com`
- **Contraseña:** `Admin2024!Yeng`
- **Rol:** Administrador Principal
- **Permisos:** Acceso completo al sistema

### 2. Joel Antonio Pool
- **Email:** `joelantoniopool@gmail.com`
- **Contraseña:** `Admin2024!Joel`
- **Rol:** Administrador Principal
- **Permisos:** Acceso completo al sistema

### 3. Juan Duarte
- **Email:** `juanduarte2317@gmail.com`
- **Contraseña:** `Admin2024!Juan`
- **Rol:** Administrador Principal
- **Permisos:** Acceso completo al sistema

---

## 🔒 Características de las Contraseñas

Todas las contraseñas cumplen con los siguientes requisitos de seguridad:

- ✅ Mínimo 8 caracteres
- ✅ Contiene mayúsculas
- ✅ Contiene minúsculas
- ✅ Contiene números
- ✅ Contiene caracteres especiales (!)
- ✅ No contiene información personal obvia
- ✅ Patrón consistente pero único por usuario

**Patrón:** `Admin2024!{NombreUsuario}`

---

## 🚀 Cómo Usar

### Primer Acceso

1. Ejecutar el script de seed:
   ```bash
   node seed-complete.js
   ```

2. Acceder al sistema:
   - URL: http://localhost:3000/login.html
   - Ingresar email y contraseña de cualquier admin
   - Serás redirigido al dashboard de administrador

### Cambiar Contraseña (Recomendado)

Una vez dentro del sistema, se recomienda cambiar la contraseña:

1. Ir a Configuración → Seguridad
2. Seleccionar "Cambiar Contraseña"
3. Ingresar contraseña actual
4. Ingresar nueva contraseña (debe cumplir requisitos)
5. Confirmar nueva contraseña

---

## 📊 Datos de Prueba Generados

El script `seed-complete.js` genera:

| Tipo de Dato | Cantidad |
|--------------|----------|
| Administradores | 3 |
| Usuarios Regulares | 50 |
| Perfiles | 50 |
| Instrumentos | 30 |
| Géneros | 20 |
| Configuraciones | 50 |
| Eventos | 40 |
| Mensajes | 50 |
| Referencias | 30 |
| Reportes | 20 |
| Bloqueos | 10 |
| Pagos | 20 |
| **TOTAL** | **~373 registros** |

---

## 🔐 Seguridad

### Recomendaciones

1. **NO compartir estas credenciales** fuera del equipo de desarrollo
2. **Cambiar contraseñas** antes de pasar a producción
3. **Usar variables de entorno** para credenciales en producción
4. **Habilitar 2FA** cuando esté disponible
5. **Rotar contraseñas** cada 90 días

### En Producción

```javascript
// NO hacer esto en producción:
const password = 'Admin2024!Yeng';

// Hacer esto en su lugar:
const password = process.env.ADMIN_PASSWORD;
```

### Almacenamiento Seguro

Las contraseñas se almacenan en la base de datos usando:
- **Algoritmo:** bcrypt
- **Rounds:** 10
- **Salt:** Generado automáticamente por bcrypt

Ejemplo de hash:
```
$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
```

---

## 🛠️ Comandos Útiles

### Ejecutar Seed Completo
```bash
node seed-complete.js
```

### Verificar Admins en BD
```sql
SELECT id_usuario, correo_electronico, nombre_completo, es_admin 
FROM Usuarios 
WHERE es_admin = TRUE;
```

### Promover Usuario a Admin
```sql
UPDATE Usuarios 
SET es_admin = TRUE 
WHERE correo_electronico = 'email@example.com';
```

### Degradar Admin a Usuario
```sql
UPDATE Usuarios 
SET es_admin = FALSE 
WHERE correo_electronico = 'email@example.com';
```

### Resetear Contraseña de Admin
```javascript
const bcrypt = require('bcrypt');
const newPassword = 'NuevaContraseña123!';
const hash = await bcrypt.hash(newPassword, 10);

// Luego ejecutar en BD:
// UPDATE Usuarios SET contraseña = '{hash}' WHERE correo_electronico = 'admin@example.com';
```

---

## 🔄 Proceso de Seed

### Orden de Ejecución

1. **Administradores** (3) - Se crean primero
2. **Usuarios Regulares** (50) - Usuarios normales
3. **Perfiles** (50) - Uno por cada usuario
4. **Catálogos** (50) - Instrumentos y Géneros
5. **Configuraciones** (50) - Una por usuario
6. **Contenido** (220) - Eventos, Mensajes, Referencias, etc.

### Tiempo Estimado

- Ejecución completa: ~30-60 segundos
- Depende de la velocidad de conexión a la BD

### Verificación Post-Seed

```bash
# Contar registros por tabla
mysql -h {host} -P {port} -u {user} -p {database} -e "
SELECT 
  (SELECT COUNT(*) FROM Usuarios) as usuarios,
  (SELECT COUNT(*) FROM Perfiles) as perfiles,
  (SELECT COUNT(*) FROM Instrumentos) as instrumentos,
  (SELECT COUNT(*) FROM Generos) as generos,
  (SELECT COUNT(*) FROM Eventos) as eventos,
  (SELECT COUNT(*) FROM Mensajes) as mensajes,
  (SELECT COUNT(*) FROM Referencias) as referencias,
  (SELECT COUNT(*) FROM Reportes) as reportes,
  (SELECT COUNT(*) FROM Bloqueos) as bloqueos,
  (SELECT COUNT(*) FROM Pagos) as pagos;
"
```

---

## 📝 Notas Importantes

### Usuarios de Prueba

Además de los 3 admins, se crean 50 usuarios regulares con:
- **Email:** `{nombre}.{apellido}@jamconnect.test{numero}`
- **Contraseña:** `Usuario123!` (todos los usuarios regulares)
- **Estado:** Activo
- **Rol:** Usuario regular (es_admin = FALSE)

### Datos Realistas

El seed genera datos realistas incluyendo:
- Nombres y apellidos hispanos comunes
- Ciudades mexicanas reales
- Instrumentos y géneros musicales variados
- Fechas aleatorias pero coherentes
- Relaciones lógicas entre entidades

### Limpieza de Datos

Para limpiar la base de datos y volver a ejecutar el seed:

```sql
-- ⚠️ CUIDADO: Esto eliminará TODOS los datos
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE Bloqueos;
TRUNCATE TABLE Reportes;
TRUNCATE TABLE Referencias;
TRUNCATE TABLE Mensajes;
TRUNCATE TABLE Pagos;
TRUNCATE TABLE Configuraciones;
TRUNCATE TABLE Eventos;
TRUNCATE TABLE Perfiles;
TRUNCATE TABLE Usuarios;
TRUNCATE TABLE Instrumentos;
TRUNCATE TABLE Generos;

SET FOREIGN_KEY_CHECKS = 1;
```

---

## 🆘 Troubleshooting

### No puedo iniciar sesión

1. Verificar que el seed se ejecutó correctamente
2. Verificar que la BD está corriendo
3. Verificar credenciales (copiar/pegar para evitar errores)
4. Revisar logs del servidor

### Error "Email ya existe"

Si ejecutas el seed múltiples veces, verás este error. Opciones:

1. Limpiar la BD primero (ver sección anterior)
2. Ignorar el error (el seed continuará con otros registros)
3. Usar diferentes emails

### Contraseña no funciona

1. Verificar que estás usando la contraseña correcta
2. Verificar que no hay espacios extra
3. Verificar que el hash bcrypt se generó correctamente
4. Intentar resetear la contraseña manualmente

---

## 📞 Contacto

Para problemas con las credenciales o acceso al sistema:

- **Yeng Lee:** yenglee2006@gmail.com
- **Joel Antonio Pool:** joelantoniopool@gmail.com
- **Juan Duarte:** juanduarte2317@gmail.com

---

**⚠️ RECORDATORIO:** Este archivo contiene información sensible. NO subir a repositorios públicos.

**Última actualización:** Diciembre 1, 2025
