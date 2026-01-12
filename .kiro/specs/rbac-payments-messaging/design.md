# Design Document

## Overview

Este diseño implementa mejoras críticas para JAMConnect Admin API:

1. **Sistema RBAC (Role-Based Access Control)**: Diferenciación clara entre Administradores y Usuarios Regulares con middlewares de autorización
2. **Sistema de Configuración**: Preferencias personalizables por usuario (notificaciones, privacidad, idioma, tema)
3. **Integración de Pagos**: Soporte para PayPal y Mercado Pago con webhooks
4. **Mensajería Mejorada**: Validaciones robustas, conversaciones, estado de lectura, bloqueos
5. **Auditoría**: Sistema de logs para acciones críticas
6. **Privacidad**: Control granular de visibilidad de perfiles

### Objetivos Principales

- Seguridad mejorada mediante control de acceso basado en roles
- Experiencia de usuario personalizable
- Monetización mediante integración de pagos
- Comunicación eficiente y segura entre usuarios
- Trazabilidad completa de acciones críticas

## Architecture

### Arquitectura de Capas

```
┌─────────────────────────────────────────┐
│         Frontend (HTML/JS)              │
│  - Login/Register                       │
│  - Dashboard Admin                      │
│  - Dashboard Usuario                    │
│  - Configuraciones                      │
│  - Mensajería                           │
└─────────────────────────────────────────┘
                  ↓ HTTP/REST
┌─────────────────────────────────────────┐
│         Middlewares                     │
│  - verifyToken (JWT)                    │
│  - verifyAdmin (RBAC)                   │
│  - validationMiddleware                 │
│  - rateLimiter                          │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Routes Layer                    │
│  - /api/auth                            │
│  - /api/usuarios                        │
│  - /api/configuraciones                 │
│  - /api/pagos                           │
│  - /api/mensajes                        │
│  - /api/conversaciones                  │
│  - /api/logs                            │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Controllers Layer               │
│  - authController                       │
│  - usuarioController                    │
│  - configuracionController              │
│  - pagoController                       │
│  - mensajeController                    │
│  - logController                        │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Models Layer                    │
│  - Usuario                              │
│  - Configuracion                        │
│  - Pago                                 │
│  - Mensaje                              │
│  - Notificacion                         │
│  - Log                                  │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Database (MySQL)                │
│  - Usuarios                             │
│  - Configuraciones                      │
│  - Pagos                                │
│  - Mensajes                             │
│  - Notificaciones                       │
│  - Logs                                 │
│  - Bloqueos                             │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         External Services               │
│  - PayPal API                           │
│  - Mercado Pago API                     │
└─────────────────────────────────────────┘
```

### Flujo de Autenticación y Autorización

```
Usuario → Login → authController
                      ↓
                  Validar credenciales
                      ↓
                  Generar JWT con {id, email, isAdmin}
                      ↓
                  Retornar token
                      ↓
Usuario → Request con token → verifyToken middleware
                                    ↓
                              Validar token
                                    ↓
                              Extraer payload
                                    ↓
                              req.user = {id, email, isAdmin}
                                    ↓
                              ¿Ruta requiere admin?
                                    ↓
                              verifyAdmin middleware
                                    ↓
                              ¿isAdmin === true?
                                    ↓
                              Permitir/Denegar acceso
```

## Components and Interfaces

### 1. Middleware de Autenticación y Autorización

#### verifyToken
```javascript
/**
 * Middleware para verificar token JWT
 * @param {Request} req - Request de Express
 * @param {Response} res - Response de Express
 * @param {NextFunction} next - Función next
 */
exports.verifyToken = (req, res, next) => {
  // Extraer token del header Authorization
  // Validar token con jwt.verify()
  // Decodificar payload y asignar a req.user
  // Llamar next() o retornar 401
}
```

#### verifyAdmin
```javascript
/**
 * Middleware para verificar permisos de administrador
 * Debe ejecutarse después de verifyToken
 * @param {Request} req - Request de Express
 * @param {Response} res - Response de Express
 * @param {NextFunction} next - Función next
 */
exports.verifyAdmin = (req, res, next) => {
  // Verificar req.user.isAdmin === true
  // Llamar next() o retornar 403
}
```

#### verifyOwnerOrAdmin
```javascript
/**
 * Middleware para verificar que el usuario es dueño del recurso o admin
 * @param {Request} req - Request de Express
 * @param {Response} res - Response de Express
 * @param {NextFunction} next - Función next
 */
exports.verifyOwnerOrAdmin = (req, res, next) => {
  // Verificar req.user.id === req.params.id || req.user.isAdmin
  // Llamar next() o retornar 403
}
```

### 2. Modelo de Configuración

```javascript
const Configuracion = {
  /**
   * Crear configuración por defecto para nuevo usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<number>} ID de configuración creada
   */
  createDefault: async (userId) => {},
  
  /**
   * Obtener configuración de usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<Object>} Configuración del usuario
   */
  findByUserId: async (userId) => {},
  
  /**
   * Actualizar configuración
   * @param {number} userId - ID del usuario
   * @param {Object} config - Datos de configuración
   * @returns {Promise<number>} Filas afectadas
   */
  update: async (userId, config) => {},
  
  /**
   * Validar valores de configuración
   * @param {Object} config - Configuración a validar
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validate: (config) => {}
}
```

### 3. Modelo de Pago

```javascript
const Pago = {
  /**
   * Crear registro de pago
   * @param {Object} paymentData - Datos del pago
   * @returns {Promise<number>} ID del pago creado
   */
  create: async (paymentData) => {},
  
  /**
   * Obtener pago por ID
   * @param {number} id - ID del pago
   * @returns {Promise<Object>} Datos del pago
   */
  findById: async (id) => {},
  
  /**
   * Obtener pagos de usuario
   * @param {number} userId - ID del usuario
   * @param {Object} filters - Filtros opcionales
   * @returns {Promise<Array>} Lista de pagos
   */
  findByUserId: async (userId, filters) => {},
  
  /**
   * Actualizar estado de pago
   * @param {number} id - ID del pago
   * @param {string} status - Nuevo estado
   * @param {Object} details - Detalles adicionales
   * @returns {Promise<number>} Filas afectadas
   */
  updateStatus: async (id, status, details) => {},
  
  /**
   * Obtener todos los pagos (solo admin)
   * @param {Object} filters - Filtros opcionales
   * @returns {Promise<Array>} Lista de pagos
   */
  findAll: async (filters) => {}
}
```

### 4. Servicio de Pagos

```javascript
const PaymentService = {
  /**
   * Procesar pago con PayPal
   * @param {Object} paymentData - Datos del pago
   * @returns {Promise<Object>} Resultado del pago
   */
  processPayPal: async (paymentData) => {},
  
  /**
   * Procesar pago con Mercado Pago
   * @param {Object} paymentData - Datos del pago
   * @returns {Promise<Object>} Resultado del pago
   */
  processMercadoPago: async (paymentData) => {},
  
  /**
   * Validar webhook de PayPal
   * @param {Object} webhookData - Datos del webhook
   * @returns {Promise<boolean>} Webhook válido
   */
  validatePayPalWebhook: async (webhookData) => {},
  
  /**
   * Validar webhook de Mercado Pago
   * @param {Object} webhookData - Datos del webhook
   * @returns {Promise<boolean>} Webhook válido
   */
  validateMercadoPagoWebhook: async (webhookData) => {},
  
  /**
   * Procesar webhook de pago
   * @param {string} provider - Proveedor (paypal o mercadopago)
   * @param {Object} webhookData - Datos del webhook
   * @returns {Promise<void>}
   */
  processWebhook: async (provider, webhookData) => {}
}
```

### 5. Modelo de Mensaje Mejorado

```javascript
const Mensaje = {
  /**
   * Crear mensaje con validaciones
   * @param {Object} messageData - Datos del mensaje
   * @returns {Promise<number>} ID del mensaje creado
   */
  create: async (messageData) => {},
  
  /**
   * Obtener conversación entre dos usuarios
   * @param {number} userId1 - ID del primer usuario
   * @param {number} userId2 - ID del segundo usuario
   * @returns {Promise<Array>} Lista de mensajes
   */
  getConversation: async (userId1, userId2) => {},
  
  /**
   * Obtener todas las conversaciones de un usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<Array>} Lista de conversaciones con último mensaje
   */
  getConversations: async (userId) => {},
  
  /**
   * Marcar mensaje como leído
   * @param {number} messageId - ID del mensaje
   * @param {number} userId - ID del usuario que lee
   * @returns {Promise<number>} Filas afectadas
   */
  markAsRead: async (messageId, userId) => {},
  
  /**
   * Contar mensajes no leídos
   * @param {number} userId - ID del usuario
   * @returns {Promise<number>} Cantidad de mensajes no leídos
   */
  countUnread: async (userId) => {},
  
  /**
   * Validar mensaje según tipo
   * @param {Object} messageData - Datos del mensaje
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validate: (messageData) => {},
  
  /**
   * Verificar si usuarios están bloqueados
   * @param {number} userId1 - ID del primer usuario
   * @param {number} userId2 - ID del segundo usuario
   * @returns {Promise<boolean>} true si están bloqueados
   */
  areBlocked: async (userId1, userId2) => {}
}
```

### 6. Modelo de Notificación

```javascript
const Notificacion = {
  /**
   * Crear notificación
   * @param {Object} notificationData - Datos de la notificación
   * @returns {Promise<number>} ID de notificación creada
   */
  create: async (notificationData) => {},
  
  /**
   * Obtener notificaciones de usuario
   * @param {number} userId - ID del usuario
   * @param {boolean} onlyUnread - Solo no leídas
   * @returns {Promise<Array>} Lista de notificaciones
   */
  findByUserId: async (userId, onlyUnread = true) => {},
  
  /**
   * Marcar notificación como leída
   * @param {number} id - ID de la notificación
   * @returns {Promise<number>} Filas afectadas
   */
  markAsRead: async (id) => {},
  
  /**
   * Marcar todas como leídas
   * @param {number} userId - ID del usuario
   * @returns {Promise<number>} Filas afectadas
   */
  markAllAsRead: async (userId) => {}
}
```

### 7. Modelo de Log

```javascript
const Log = {
  /**
   * Crear registro de log
   * @param {Object} logData - Datos del log
   * @returns {Promise<number>} ID del log creado
   */
  create: async (logData) => {},
  
  /**
   * Obtener logs con filtros
   * @param {Object} filters - Filtros (usuario, acción, fecha, etc.)
   * @returns {Promise<Array>} Lista de logs
   */
  findAll: async (filters) => {},
  
  /**
   * Obtener logs de usuario específico
   * @param {number} userId - ID del usuario
   * @param {Object} filters - Filtros adicionales
   * @returns {Promise<Array>} Lista de logs
   */
  findByUserId: async (userId, filters) => {}
}
```

## Data Models

### Tabla: Configuraciones

```sql
CREATE TABLE Configuraciones (
    id_configuracion INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL UNIQUE,
    
    -- Notificaciones
    notificaciones_email BOOLEAN DEFAULT TRUE,
    notificaciones_push BOOLEAN DEFAULT TRUE,
    notificaciones_mensajes BOOLEAN DEFAULT TRUE,
    notificaciones_eventos BOOLEAN DEFAULT TRUE,
    
    -- Privacidad
    perfil_visible ENUM('publico', 'privado', 'solo_contactos') DEFAULT 'publico',
    mostrar_email BOOLEAN DEFAULT FALSE,
    permitir_mensajes ENUM('todos', 'solo_contactos', 'nadie') DEFAULT 'todos',
    
    -- Preferencias
    idioma VARCHAR(10) DEFAULT 'es',
    tema ENUM('claro', 'oscuro', 'auto') DEFAULT 'auto',
    zona_horaria VARCHAR(50) DEFAULT 'America/Mexico_City',
    
    -- Timestamps
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE,
    INDEX idx_usuario (id_usuario)
);
```

### Tabla: Pagos

```sql
CREATE TABLE Pagos (
    id_pago INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    
    -- Datos del pago
    monto DECIMAL(10, 2) NOT NULL,
    moneda VARCHAR(3) DEFAULT 'MXN',
    metodo_pago ENUM('paypal', 'mercadopago') NOT NULL,
    estado ENUM('pendiente', 'completado', 'fallido', 'reembolsado') DEFAULT 'pendiente',
    
    -- Referencias externas
    id_transaccion_externa VARCHAR(255),
    id_orden_externa VARCHAR(255),
    
    -- Detalles
    descripcion TEXT,
    datos_adicionales JSON,
    
    -- Timestamps
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_completado DATETIME,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE,
    INDEX idx_usuario (id_usuario),
    INDEX idx_estado (estado),
    INDEX idx_metodo (metodo_pago),
    INDEX idx_transaccion (id_transaccion_externa)
);
```

### Tabla: Notificaciones

```sql
CREATE TABLE Notificaciones (
    id_notificacion INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    
    -- Datos de la notificación
    tipo ENUM('mensaje', 'evento', 'sistema', 'pago') NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    contenido TEXT,
    
    -- Estado
    leida BOOLEAN DEFAULT FALSE,
    
    -- Referencia opcional
    id_referencia INT,
    tipo_referencia VARCHAR(50),
    
    -- Timestamps
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_lectura DATETIME,
    
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE,
    INDEX idx_usuario (id_usuario),
    INDEX idx_leida (leida),
    INDEX idx_tipo (tipo)
);
```

### Tabla: Logs

```sql
CREATE TABLE Logs (
    id_log INT PRIMARY KEY AUTO_INCREMENT,
    
    -- Usuario que realiza la acción
    id_usuario INT,
    
    -- Acción realizada
    accion VARCHAR(100) NOT NULL,
    entidad VARCHAR(50),
    id_entidad INT,
    
    -- Detalles
    descripcion TEXT,
    datos_antes JSON,
    datos_despues JSON,
    
    -- Contexto
    ip_address VARCHAR(45),
    user_agent TEXT,
    
    -- Resultado
    exitoso BOOLEAN DEFAULT TRUE,
    mensaje_error TEXT,
    
    -- Timestamp
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE SET NULL,
    INDEX idx_usuario (id_usuario),
    INDEX idx_accion (accion),
    INDEX idx_entidad (entidad, id_entidad),
    INDEX idx_fecha (fecha_creacion)
);
```

### Actualización Tabla: Mensajes

```sql
-- Agregar campos adicionales a la tabla existente
ALTER TABLE Mensajes
ADD COLUMN tamano_archivo INT COMMENT 'Tamaño en bytes para archivos multimedia',
ADD COLUMN formato_archivo VARCHAR(10) COMMENT 'Formato del archivo (jpg, mp3, mp4, etc.)',
ADD COLUMN ruta_archivo VARCHAR(500) COMMENT 'Ruta del archivo multimedia',
ADD INDEX idx_remitente (id_remitente),
ADD INDEX idx_destinatario (id_destinatario),
ADD INDEX idx_estado_lectura (estado_lectura),
ADD INDEX idx_fecha (fecha_envio);
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### RBAC y Autenticación

**Property 1: Token JWT contiene campo isAdmin**
*For any* usuario autenticado, el token JWT generado debe contener el campo isAdmin con el valor correcto según el campo es_admin de la base de datos
**Validates: Requirements 1.4**

**Property 2: Middleware verifica permisos de admin**
*For any* petición a ruta protegida con verifyAdmin, el sistema debe verificar que req.user.isAdmin sea TRUE antes de permitir acceso
**Validates: Requirements 1.1, 2.3**

**Property 3: Usuario regular no accede a rutas admin**
*For any* usuario con isAdmin = FALSE, intentar acceder a rutas de administración debe retornar error 403
**Validates: Requirements 1.2, 2.4**

**Property 4: Administrador accede a todas las rutas**
*For any* usuario con isAdmin = TRUE, debe poder acceder a cualquier ruta sin restricciones de autorización
**Validates: Requirements 1.3**

**Property 5: Token inválido retorna 401**
*For any* token JWT inválido o expirado, el middleware verifyToken debe retornar error 401 con mensaje descriptivo
**Validates: Requirements 2.2**

**Property 6: Usuario solo accede a sus propios recursos**
*For any* usuario regular intentando acceder a recursos de otro usuario (GET /api/usuarios/:id), el sistema debe retornar error 403 si el ID no coincide con su propio ID
**Validates: Requirements 3.2**

**Property 7: Administrador accede a cualquier recurso de usuario**
*For any* administrador, debe poder acceder a GET /api/usuarios/:id de cualquier usuario sin restricciones
**Validates: Requirements 3.3**

**Property 8: Usuario regular no puede eliminar usuarios**
*For any* usuario regular, intentar DELETE /api/usuarios/:id debe retornar error 403 independientemente del ID
**Validates: Requirements 3.4**

**Property 9: Administrador puede eliminar usuarios**
*For any* administrador ejecutando DELETE /api/usuarios/:id, el sistema debe eliminar el usuario y retornar éxito
**Validates: Requirements 3.5**

### Configuraciones

**Property 10: Creación automática de configuración**
*For any* usuario nuevo creado, el sistema debe crear automáticamente un registro de configuración con valores por defecto
**Validates: Requirements 4.1**

**Property 11: Validación de valores de configuración**
*For any* actualización de configuración, el sistema debe validar que los valores cumplan con el esquema definido (tipos, enums, rangos)
**Validates: Requirements 4.2, 4.5**

**Property 12: Usuario solo consulta su configuración**
*For any* usuario regular consultando configuraciones, el sistema debe retornar solo su propia configuración
**Validates: Requirements 4.3**

**Property 13: Administrador consulta cualquier configuración**
*For any* administrador, debe poder consultar la configuración de cualquier usuario
**Validates: Requirements 4.4**

**Property 14: Integridad referencial de configuraciones**
*For any* configuración insertada, debe existir un id_usuario válido en la tabla Usuarios
**Validates: Requirements 5.2**

**Property 15: Eliminación en cascada de configuración**
*For any* usuario eliminado, su configuración debe eliminarse automáticamente por la restricción ON DELETE CASCADE
**Validates: Requirements 5.3**

### Pagos

**Property 16: Validación de método de pago**
*For any* intento de pago, el sistema debe validar que el método sea 'paypal' o 'mercadopago' antes de procesar
**Validates: Requirements 6.1**

**Property 17: Registro de pago exitoso**
*For any* pago completado exitosamente, el sistema debe crear un registro en la tabla Pagos con estado 'completado'
**Validates: Requirements 6.4**

**Property 18: Registro de pago fallido**
*For any* pago que falla, el sistema debe retornar error descriptivo y registrar el intento con estado 'fallido'
**Validates: Requirements 6.5**

**Property 19: Almacenamiento de ID de transacción externa**
*For any* pago registrado, el sistema debe almacenar el id_transaccion_externa proporcionado por el proveedor
**Validates: Requirements 7.2**

**Property 20: Filtrado de pagos por usuario**
*For any* usuario consultando sus pagos, el sistema debe retornar solo pagos donde id_usuario coincide con su ID
**Validates: Requirements 7.5**

**Property 21: Administrador consulta todos los pagos**
*For any* administrador consultando pagos, el sistema debe retornar todos los pagos sin filtrar por usuario
**Validates: Requirements 7.4**

**Property 22: Validación de webhook PayPal**
*For any* webhook recibido de PayPal, el sistema debe validar la firma usando el SDK de PayPal antes de procesarlo
**Validates: Requirements 8.1**

**Property 23: Validación de webhook Mercado Pago**
*For any* webhook recibido de Mercado Pago, el sistema debe validar la firma usando el SDK de Mercado Pago antes de procesarlo
**Validates: Requirements 8.2**

**Property 24: Actualización de estado por webhook completado**
*For any* webhook válido indicando pago completado, el sistema debe actualizar el estado del pago a 'completado'
**Validates: Requirements 8.3**

**Property 25: Actualización de estado por webhook fallido**
*For any* webhook válido indicando pago fallido, el sistema debe actualizar el estado del pago a 'fallido'
**Validates: Requirements 8.4**

**Property 26: Rechazo de webhook inválido**
*For any* webhook con firma inválida o no verificable, el sistema debe rechazar la petición y registrar el intento en logs
**Validates: Requirements 8.5**

### Mensajería

**Property 27: Validación de destinatario y bloqueo**
*For any* mensaje enviado, el sistema debe validar que el destinatario exista y que no haya bloqueo mutuo antes de crear el mensaje
**Validates: Requirements 9.1**

**Property 28: Validación de tipo de contenido**
*For any* mensaje enviado, el sistema debe validar que el tipo sea 'texto', 'imagen', 'audio' o 'video'
**Validates: Requirements 9.2**

**Property 29: Validación de archivos multimedia**
*For any* mensaje con archivo multimedia, el sistema debe validar tamaño y formato según el tipo de contenido
**Validates: Requirements 9.3**

**Property 30: Usuario solo consulta sus mensajes**
*For any* usuario consultando mensajes, el sistema debe retornar solo mensajes donde es remitente o destinatario
**Validates: Requirements 9.4**

**Property 31: Bloqueo impide mensajes**
*For any* par de usuarios con bloqueo activo, el sistema debe impedir el envío de mensajes en ambas direcciones
**Validates: Requirements 9.5**

**Property 32: Agrupación de conversaciones**
*For any* usuario consultando conversaciones, el sistema debe agrupar mensajes por usuario interlocutor
**Validates: Requirements 10.1**

**Property 33: Ordenamiento de mensajes**
*For any* conversación mostrada, los mensajes deben estar ordenados por fecha_envio en orden ascendente
**Validates: Requirements 10.2**

**Property 34: Actualización de estado de lectura**
*For any* mensaje leído por el destinatario, el sistema debe actualizar estado_lectura a TRUE
**Validates: Requirements 10.3**

**Property 35: Conteo de mensajes no leídos**
*For any* conversación consultada, el sistema debe incluir el conteo de mensajes con estado_lectura = FALSE
**Validates: Requirements 10.4**

**Property 36: Indicador de lectura para remitente**
*For any* mensaje enviado por el usuario actual, el sistema debe mostrar si fue leído por el destinatario
**Validates: Requirements 10.5**

**Property 37: Validación de longitud de texto**
*For any* mensaje de tipo 'texto', el contenido no debe estar vacío y debe tener máximo 5000 caracteres
**Validates: Requirements 11.1**

**Property 38: Validación de formato de imagen**
*For any* mensaje de tipo 'imagen', el formato debe ser JPG, PNG o GIF y tamaño máximo 5MB
**Validates: Requirements 11.2**

**Property 39: Validación de formato de audio**
*For any* mensaje de tipo 'audio', el formato debe ser MP3, WAV o OGG y tamaño máximo 10MB
**Validates: Requirements 11.3**

**Property 40: Validación de formato de video**
*For any* mensaje de tipo 'video', el formato debe ser MP4, WEBM o AVI y tamaño máximo 50MB
**Validates: Requirements 11.4**

**Property 41: Error descriptivo en validación**
*For any* contenido que no cumple validaciones, el sistema debe retornar error 400 con detalles específicos del problema
**Validates: Requirements 11.5**

**Property 42: Registro de bloqueo**
*For any* usuario bloqueando a otro, el sistema debe crear un registro en la tabla Bloqueos con ambos IDs
**Validates: Requirements 12.1**

**Property 43: Mensaje bloqueado retorna 403**
*For any* usuario bloqueado intentando enviar mensaje, el sistema debe retornar error 403 sin revelar que está bloqueado
**Validates: Requirements 12.2**

**Property 44: Exclusión de mensajes bloqueados**
*For any* usuario consultando mensajes, el sistema debe excluir mensajes de usuarios que tiene bloqueados
**Validates: Requirements 12.3**

**Property 45: Eliminación de bloqueo**
*For any* usuario desbloqueando a otro, el sistema debe eliminar el registro de bloqueo de la tabla Bloqueos
**Validates: Requirements 12.4**

**Property 46: Administrador ve todos los mensajes**
*For any* administrador consultando mensajes, el sistema debe mostrar todos los mensajes sin filtrar por bloqueos
**Validates: Requirements 12.5**

### Notificaciones

**Property 47: Creación de notificación por mensaje**
*For any* mensaje nuevo recibido, el sistema debe crear una notificación en la tabla Notificaciones para el destinatario
**Validates: Requirements 13.1**

**Property 48: Consulta de notificaciones no leídas**
*For any* usuario consultando notificaciones sin parámetros, el sistema debe retornar solo notificaciones con leida = FALSE
**Validates: Requirements 13.2**

**Property 49: Marcar notificación como leída**
*For any* notificación marcada como leída, el sistema debe actualizar el campo leida a TRUE
**Validates: Requirements 13.3**

**Property 50: Respeto de configuración de notificaciones**
*For any* usuario con notificaciones_mensajes = FALSE en configuración, el sistema no debe crear notificaciones de mensajes
**Validates: Requirements 13.4**

**Property 51: No notificar mensajes de bloqueados**
*For any* mensaje de un usuario bloqueado, el sistema no debe crear notificación para el destinatario
**Validates: Requirements 13.5**

### Auditoría

**Property 52: Log de inicio de sesión**
*For any* usuario iniciando sesión, el sistema debe registrar el evento en Logs con IP, timestamp y resultado
**Validates: Requirements 14.1**

**Property 53: Log de modificación por admin**
*For any* administrador modificando datos de otro usuario, el sistema debe registrar la acción con datos antes y después
**Validates: Requirements 14.2**

**Property 54: Log de pago**
*For any* pago realizado, el sistema debe registrar el evento con monto, método y resultado
**Validates: Requirements 14.3**

**Property 55: Log de bloqueo/suspensión**
*For any* usuario bloqueado o suspendido, el sistema debe registrar la acción con motivo y usuario que la realizó
**Validates: Requirements 14.4**

**Property 56: Filtrado de logs por admin**
*For any* administrador consultando logs, el sistema debe permitir filtrar por usuario, acción, fecha y resultado
**Validates: Requirements 14.5**

### Privacidad

**Property 57: Validación de visibilidad de perfil**
*For any* configuración de visibilidad de perfil, el valor debe ser 'publico', 'privado' o 'solo_contactos'
**Validates: Requirements 15.1**

**Property 58: Ocultamiento de perfil privado**
*For any* perfil con visibilidad 'privado', el sistema debe ocultarlo en búsquedas públicas
**Validates: Requirements 15.2**

**Property 59: Perfil solo_contactos**
*For any* perfil con visibilidad 'solo_contactos', el sistema debe mostrarlo solo a usuarios con conversaciones previas
**Validates: Requirements 15.3**

**Property 60: Acceso denegado a perfil privado**
*For any* usuario sin permisos intentando ver un perfil privado, el sistema debe retornar error 403
**Validates: Requirements 15.4**

**Property 61: Administrador ve todos los perfiles**
*For any* administrador consultando perfiles, el sistema debe mostrar todos sin restricciones de privacidad
**Validates: Requirements 15.5**

## Error Handling

### Estrategia General

1. **Errores de Autenticación (401)**
   - Token no proporcionado
   - Token inválido o expirado
   - Token malformado

2. **Errores de Autorización (403)**
   - Usuario sin permisos suficientes
   - Intento de acceso a recurso de otro usuario
   - Usuario bloqueado intentando enviar mensaje

3. **Errores de Validación (400)**
   - Datos faltantes o inválidos
   - Formato de archivo incorrecto
   - Tamaño de archivo excedido
   - Valores fuera de rango permitido

4. **Errores de Recurso No Encontrado (404)**
   - Usuario no existe
   - Mensaje no existe
   - Configuración no existe

5. **Errores de Conflicto (409)**
   - Email ya registrado
   - Bloqueo ya existe
   - Pago duplicado

6. **Errores del Servidor (500)**
   - Error de base de datos
   - Error en API externa (PayPal, Mercado Pago)
   - Error inesperado

### Formato de Respuesta de Error

```javascript
{
  success: false,
  error: {
    code: "ERROR_CODE",
    message: "Mensaje descriptivo para el usuario",
    details: {
      // Detalles adicionales según el tipo de error
      field: "nombre_campo",
      value: "valor_recibido",
      expected: "valor_esperado"
    }
  },
  timestamp: "2024-12-01T20:00:00Z"
}
```

### Manejo de Errores en Middlewares

```javascript
// Middleware de manejo de errores global
app.use((err, req, res, next) => {
  // Log del error
  Log.create({
    id_usuario: req.user?.id,
    accion: 'ERROR',
    descripcion: err.message,
    ip_address: req.ip,
    user_agent: req.get('user-agent'),
    exitoso: false,
    mensaje_error: err.stack
  });

  // Respuesta según tipo de error
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Datos de entrada inválidos',
        details: err.details
      }
    });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'No autorizado'
      }
    });
  }

  // Error genérico
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Error interno del servidor'
    }
  });
});
```

## Testing Strategy

### Enfoque Dual de Testing

Este proyecto utilizará dos tipos complementarios de pruebas:

1. **Unit Tests**: Para casos específicos, ejemplos concretos y edge cases
2. **Property-Based Tests**: Para verificar propiedades universales que deben cumplirse en todos los casos

### Framework de Property-Based Testing

Utilizaremos **fast-check** para JavaScript/Node.js, que es la biblioteca estándar para property-based testing en el ecosistema Node.

```bash
npm install --save-dev fast-check
```

### Configuración de Property Tests

Cada property test debe:
- Ejecutar mínimo 100 iteraciones con datos aleatorios
- Estar etiquetado con comentario referenciando la propiedad del diseño
- Usar generadores inteligentes que produzcan datos válidos

Ejemplo de formato:

```javascript
/**
 * Feature: rbac-payments-messaging, Property 1: Token JWT contiene campo isAdmin
 * Validates: Requirements 1.4
 */
test('JWT token contains isAdmin field for any user', () => {
  fc.assert(
    fc.property(
      fc.record({
        id: fc.integer({ min: 1 }),
        email: fc.emailAddress(),
        es_admin: fc.boolean()
      }),
      (user) => {
        const token = generateToken(user);
        const decoded = jwt.decode(token);
        
        expect(decoded).toHaveProperty('isAdmin');
        expect(decoded.isAdmin).toBe(user.es_admin);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Tests

Los unit tests cubrirán:
- Casos específicos de autenticación y autorización
- Integración con APIs externas (PayPal, Mercado Pago)
- Validaciones de formato de archivos
- Casos edge de configuraciones

### Property-Based Tests

Los property tests verificarán:
- Propiedades de RBAC (Properties 1-9)
- Propiedades de configuración (Properties 10-15)
- Propiedades de pagos (Properties 16-26)
- Propiedades de mensajería (Properties 27-46)
- Propiedades de notificaciones (Properties 47-51)
- Propiedades de auditoría (Properties 52-56)
- Propiedades de privacidad (Properties 57-61)

### Estrategia de Generadores

```javascript
// Generador de usuarios
const userGenerator = fc.record({
  id: fc.integer({ min: 1, max: 10000 }),
  email: fc.emailAddress(),
  name: fc.string({ minLength: 3, maxLength: 100 }),
  es_admin: fc.boolean(),
  estado_cuenta: fc.constantFrom('activo', 'suspendido', 'eliminado')
});

// Generador de tokens JWT
const tokenGenerator = fc.record({
  id: fc.integer({ min: 1 }),
  email: fc.emailAddress(),
  isAdmin: fc.boolean()
}).map(payload => jwt.sign(payload, process.env.JWT_SECRET));

// Generador de mensajes
const messageGenerator = fc.record({
  id_remitente: fc.integer({ min: 1, max: 1000 }),
  id_destinatario: fc.integer({ min: 1, max: 1000 }),
  tipo: fc.constantFrom('texto', 'imagen', 'audio', 'video'),
  contenido: fc.string({ minLength: 1, maxLength: 5000 })
});

// Generador de configuraciones
const configGenerator = fc.record({
  notificaciones_email: fc.boolean(),
  notificaciones_push: fc.boolean(),
  perfil_visible: fc.constantFrom('publico', 'privado', 'solo_contactos'),
  idioma: fc.constantFrom('es', 'en', 'fr'),
  tema: fc.constantFrom('claro', 'oscuro', 'auto')
});
```

### Cobertura de Tests

Objetivo de cobertura:
- **Statements**: 80%+
- **Branches**: 75%+
- **Functions**: 85%+
- **Lines**: 80%+

### Ejecución de Tests

```bash
# Ejecutar todos los tests
npm test

# Ejecutar solo unit tests
npm run test:unit

# Ejecutar solo property tests
npm run test:property

# Ejecutar con cobertura
npm run test:coverage

# Ejecutar en modo watch
npm run test:watch
```

## Security Considerations

### 1. Autenticación y Autorización

- **JWT Secret**: Usar variable de entorno segura, mínimo 256 bits
- **Token Expiration**: Tokens expiran en 24 horas
- **Refresh Tokens**: Implementar refresh tokens para sesiones largas
- **Rate Limiting**: Limitar intentos de login (5 por 15 minutos)

### 2. Validación de Entrada

- **Sanitización**: Limpiar todos los inputs del usuario
- **Validación de Tipos**: Usar express-validator en todos los endpoints
- **SQL Injection**: Usar prepared statements (ya implementado con mysql2)
- **XSS**: Escapar contenido HTML en mensajes

### 3. Manejo de Archivos

- **Validación de Tipo**: Verificar MIME type real, no solo extensión
- **Límites de Tamaño**: Aplicar límites estrictos por tipo
- **Almacenamiento Seguro**: Guardar archivos fuera del webroot
- **Nombres Únicos**: Generar nombres aleatorios para evitar colisiones

### 4. Privacidad de Datos

- **Encriptación**: Usar bcrypt para contraseñas (ya implementado)
- **HTTPS**: Forzar HTTPS en producción
- **Datos Sensibles**: No loguear contraseñas ni tokens completos
- **GDPR**: Permitir exportación y eliminación de datos

### 5. APIs Externas

- **Validación de Webhooks**: Siempre validar firma de webhooks
- **Secrets Seguros**: Almacenar API keys en variables de entorno
- **Timeouts**: Configurar timeouts para llamadas a APIs externas
- **Retry Logic**: Implementar reintentos con backoff exponencial

### 6. Auditoría

- **Logging**: Registrar todas las acciones críticas
- **IP Tracking**: Guardar IP en logs de autenticación
- **Anomaly Detection**: Monitorear patrones sospechosos
- **Retention**: Mantener logs por mínimo 90 días

## Performance Considerations

### 1. Base de Datos

- **Índices**: Crear índices en campos frecuentemente consultados
- **Connection Pooling**: Ya configurado (10 conexiones)
- **Query Optimization**: Usar EXPLAIN para queries complejas
- **Caching**: Implementar Redis para datos frecuentes

### 2. APIs

- **Paginación**: Implementar en endpoints que retornan listas
- **Lazy Loading**: Cargar datos bajo demanda
- **Compression**: Usar gzip para respuestas grandes
- **CDN**: Usar CDN para archivos multimedia

### 3. Mensajería

- **WebSockets**: Considerar WebSockets para mensajes en tiempo real
- **Message Queues**: Usar cola para procesamiento asíncrono
- **Batch Operations**: Agrupar operaciones de lectura

### 4. Monitoreo

- **APM**: Implementar Application Performance Monitoring
- **Metrics**: Recolectar métricas de rendimiento
- **Alerts**: Configurar alertas para degradación de performance

## Deployment Considerations

### Variables de Entorno Requeridas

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
PAYPAL_MODE=sandbox # o production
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
MAX_FILE_SIZE=52428800 # 50MB en bytes

# Redis (opcional)
REDIS_URL=
```

### Migraciones de Base de Datos

Ejecutar en orden:
1. `migrations/001_add_admin_field.sql` (ya existe)
2. `migrations/002_create_configuraciones.sql` (nuevo)
3. `migrations/003_create_pagos.sql` (nuevo)
4. `migrations/004_create_notificaciones.sql` (nuevo)
5. `migrations/005_create_logs.sql` (nuevo)
6. `migrations/006_update_mensajes.sql` (nuevo)

### Checklist de Deployment

- [ ] Aplicar todas las migraciones
- [ ] Configurar variables de entorno
- [ ] Instalar dependencias de producción
- [ ] Configurar HTTPS/SSL
- [ ] Configurar CORS para dominio de producción
- [ ] Configurar webhooks en PayPal y Mercado Pago
- [ ] Crear usuario administrador inicial
- [ ] Configurar backups automáticos
- [ ] Configurar monitoreo y alertas
- [ ] Probar flujo completo de pago
- [ ] Verificar logs y auditoría

## Future Enhancements

### Fase 2 (Corto Plazo)

1. **WebSockets para Mensajería en Tiempo Real**
   - Implementar Socket.io
   - Notificaciones push en tiempo real
   - Indicador de "escribiendo..."

2. **Sistema de Suscripciones**
   - Planes premium con pagos recurrentes
   - Gestión de suscripciones
   - Cancelación y reembolsos

3. **Búsqueda Avanzada**
   - Filtros por instrumentos, géneros, ubicación
   - Búsqueda full-text
   - Recomendaciones personalizadas

### Fase 3 (Mediano Plazo)

1. **Sistema de Reputación**
   - Badges y logros
   - Sistema de puntos
   - Ranking de usuarios

2. **Integración con Redes Sociales**
   - Login con Google, Facebook
   - Compartir en redes sociales
   - Importar contactos

3. **Analytics Dashboard**
   - Métricas de uso
   - Reportes de pagos
   - Estadísticas de mensajería

### Fase 4 (Largo Plazo)

1. **Mobile App**
   - App nativa iOS/Android
   - Notificaciones push nativas
   - Compartir ubicación

2. **Video Llamadas**
   - Integración con WebRTC
   - Salas de jam session virtuales
   - Grabación de sesiones

3. **Marketplace**
   - Venta de servicios musicales
   - Contratación de músicos
   - Sistema de escrow

---

**Fin del Documento de Diseño**

*Última actualización: Diciembre 2024*
*Versión: 1.0.0*
