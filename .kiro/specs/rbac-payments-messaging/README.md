# RBAC, Payments & Messaging - Feature Specification

## 📋 Overview

Esta especificación define las mejoras críticas para JAMConnect Admin API:

1. **Sistema RBAC** - Control de acceso basado en roles (Admin vs Usuario Regular)
2. **Configuraciones** - Preferencias personalizables por usuario
3. **Pagos** - Integración con PayPal y Mercado Pago
4. **Mensajería Mejorada** - Validaciones robustas y características avanzadas
5. **Auditoría** - Sistema completo de logs
6. **Privacidad** - Control granular de visibilidad

## 📁 Archivos de la Especificación

- **requirements.md** - 15 requisitos con 75 criterios de aceptación
- **design.md** - Diseño completo con 61 propiedades de correctitud
- **tasks.md** - 35 tareas de implementación con tests obligatorios

## 🎯 Propiedades de Correctitud

El diseño incluye **61 propiedades verificables** mediante property-based testing:

### RBAC y Autenticación (Properties 1-9)
- Validación de tokens JWT con campo isAdmin
- Restricciones de acceso por rol
- Autorización de recursos

### Configuraciones (Properties 10-15)
- Creación automática de configuración
- Validaciones de valores
- Integridad referencial

### Pagos (Properties 16-26)
- Validación de métodos de pago
- Registro de transacciones
- Webhooks de PayPal y Mercado Pago

### Mensajería (Properties 27-46)
- Validaciones de contenido
- Conversaciones y estado de lectura
- Sistema de bloqueos

### Notificaciones (Properties 47-51)
- Creación automática
- Respeto de configuraciones
- Filtrado por bloqueos

### Auditoría (Properties 52-56)
- Logs de acciones críticas
- Filtrado avanzado

### Privacidad (Properties 57-61)
- Control de visibilidad de perfiles
- Restricciones de acceso

## 🛠️ Stack Tecnológico

### Backend
- **Node.js** + **Express** - Framework web
- **MySQL** - Base de datos
- **JWT** - Autenticación
- **bcrypt** - Encriptación de contraseñas

### Pagos
- **PayPal REST SDK** - Integración con PayPal
- **Mercado Pago SDK** - Integración con Mercado Pago

### Testing
- **fast-check** - Property-based testing
- **Jest** - Framework de testing
- **Supertest** - Testing de APIs

### Validación
- **express-validator** - Validación de inputs

## 📊 Nuevas Tablas de Base de Datos

### Configuraciones
```sql
- id_configuracion (PK)
- id_usuario (FK, UNIQUE)
- notificaciones_email, notificaciones_push, notificaciones_mensajes, notificaciones_eventos
- perfil_visible, mostrar_email, permitir_mensajes
- idioma, tema, zona_horaria
- fecha_creacion, fecha_actualizacion
```

### Pagos
```sql
- id_pago (PK)
- id_usuario (FK)
- monto, moneda, metodo_pago, estado
- id_transaccion_externa, id_orden_externa
- descripcion, datos_adicionales (JSON)
- fecha_creacion, fecha_completado, fecha_actualizacion
```

### Notificaciones
```sql
- id_notificacion (PK)
- id_usuario (FK)
- tipo, titulo, contenido
- leida
- id_referencia, tipo_referencia
- fecha_creacion, fecha_lectura
```

### Logs
```sql
- id_log (PK)
- id_usuario (FK)
- accion, entidad, id_entidad
- descripcion, datos_antes (JSON), datos_despues (JSON)
- ip_address, user_agent
- exitoso, mensaje_error
- fecha_creacion
```

## 🚀 Plan de Implementación

### Fase 1: Fundamentos (Tareas 1-6)
- Configurar entorno y dependencias
- Implementar middlewares RBAC
- Sistema de configuraciones

### Fase 2: Pagos (Tareas 7-11)
- Modelo y migración de Pagos
- Integración PayPal y Mercado Pago
- Webhooks

### Fase 3: Mensajería (Tareas 12-16)
- Mejoras al modelo de Mensaje
- Validaciones robustas
- Sistema de conversaciones
- Bloqueos mejorados

### Fase 4: Notificaciones y Auditoría (Tareas 17-22)
- Sistema de notificaciones
- Logs de auditoría
- Integración con acciones críticas

### Fase 5: Privacidad y Finalización (Tareas 23-35)
- Control de privacidad de perfiles
- Autorización mejorada
- Documentación y deployment

## 🧪 Estrategia de Testing

### Property-Based Testing
- **Framework**: fast-check
- **Iteraciones**: Mínimo 100 por propiedad
- **Cobertura**: 61 propiedades verificables

### Unit Testing
- Casos específicos y edge cases
- Integración con APIs externas
- Validaciones de formato

### Integration Testing
- Flujos end-to-end completos
- Testing de webhooks
- Testing de autorización

### Objetivos de Cobertura
- **Statements**: 80%+
- **Branches**: 75%+
- **Functions**: 85%+
- **Lines**: 80%+

## 🔐 Consideraciones de Seguridad

1. **JWT Secret**: Mínimo 256 bits, en variable de entorno
2. **Rate Limiting**: 5 intentos de login por 15 minutos
3. **Validación de Entrada**: express-validator en todos los endpoints
4. **SQL Injection**: Prepared statements (mysql2)
5. **XSS**: Escapar contenido HTML
6. **Validación de Archivos**: MIME type real, no solo extensión
7. **Webhooks**: Siempre validar firma
8. **HTTPS**: Forzar en producción
9. **Logging**: No loguear contraseñas ni tokens completos
10. **Auditoría**: Registrar todas las acciones críticas

## 📦 Variables de Entorno Requeridas

```env
# Base de Datos
MYSQLHOST=
MYSQLUSER=
MYSQLPASSWORD=
MYSQLDATABASE=
MYSQLPORT=

# JWT
JWT_SECRET=
JWT_EXPIRATION=24h

# PayPal
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
PAYPAL_MODE=sandbox
PAYPAL_WEBHOOK_ID=

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_PUBLIC_KEY=
MERCADOPAGO_WEBHOOK_SECRET=

# Aplicación
NODE_ENV=production
PORT=3000
FRONTEND_URL=

# Archivos
UPLOAD_DIR=/var/uploads
MAX_FILE_SIZE=52428800
```

## 📝 Migraciones de Base de Datos

Ejecutar en orden:

1. ✅ `001_add_admin_field.sql` (ya aplicada)
2. ⏳ `002_create_configuraciones.sql`
3. ⏳ `003_create_pagos.sql`
4. ⏳ `004_create_notificaciones.sql`
5. ⏳ `005_create_logs.sql`
6. ⏳ `006_update_mensajes.sql`

## 🎯 Próximos Pasos

1. **Revisar la especificación completa**
   - Leer requirements.md
   - Revisar design.md
   - Entender tasks.md

2. **Configurar entorno de desarrollo**
   - Instalar dependencias
   - Configurar variables de entorno
   - Crear cuentas sandbox en PayPal y Mercado Pago

3. **Comenzar implementación**
   - Ejecutar Tarea 1: Configurar entorno y dependencias
   - Seguir el plan de tareas secuencialmente
   - Escribir tests para cada funcionalidad

4. **Testing continuo**
   - Ejecutar tests después de cada tarea
   - Mantener cobertura >80%
   - Verificar propiedades de correctitud

5. **Deployment**
   - Aplicar migraciones en producción
   - Configurar webhooks
   - Verificar funcionamiento completo

## 📚 Recursos Adicionales

### Documentación de APIs
- [PayPal REST API](https://developer.paypal.com/docs/api/overview/)
- [Mercado Pago API](https://www.mercadopago.com.mx/developers/es/docs)
- [fast-check Documentation](https://fast-check.dev/)

### Guías de Seguridad
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Node.js Security Checklist](https://blog.risingstack.com/node-js-security-checklist/)

## ✅ Checklist de Inicio

- [ ] Leer requirements.md completo
- [ ] Leer design.md completo
- [ ] Revisar tasks.md
- [ ] Instalar fast-check: `npm install --save-dev fast-check`
- [ ] Instalar PayPal SDK: `npm install @paypal/checkout-server-sdk`
- [ ] Instalar Mercado Pago SDK: `npm install mercadopago`
- [ ] Crear cuenta sandbox en PayPal
- [ ] Crear cuenta de prueba en Mercado Pago
- [ ] Configurar variables de entorno
- [ ] Ejecutar Tarea 1 del plan de implementación

---

**Versión**: 1.0.0  
**Fecha**: Diciembre 2024  
**Estado**: Listo para implementación
