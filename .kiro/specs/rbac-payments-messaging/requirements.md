# Requirements Document

## Introduction

JAMConnect es una plataforma para conectar músicos. Este documento especifica los requisitos para mejorar el sistema con:
1. Control de acceso basado en roles (RBAC) diferenciando Administradores y Usuarios
2. Sistema de configuración personalizable por rol
3. Integración de métodos de pago (PayPal y Mercado Pago)
4. Sistema de mensajería mejorado con validaciones y características avanzadas

## Glossary

- **Sistema**: La aplicación JAMConnect Admin API
- **Usuario Regular**: Músico registrado en la plataforma con permisos limitados (es_admin = FALSE)
- **Administrador**: Usuario con permisos completos de gestión (es_admin = TRUE)
- **RBAC**: Role-Based Access Control (Control de Acceso Basado en Roles)
- **Middleware**: Componente que intercepta peticiones HTTP para validar permisos
- **Token JWT**: JSON Web Token usado para autenticación
- **Configuración**: Preferencias y ajustes personalizables del usuario
- **Método de Pago**: Sistema de procesamiento de pagos (PayPal o Mercado Pago)
- **Mensaje**: Comunicación entre usuarios de la plataforma
- **Conversación**: Conjunto de mensajes entre dos usuarios
- **Estado de Lectura**: Indicador de si un mensaje ha sido leído

## Requirements

### Requirement 1: Sistema de Roles y Permisos

**User Story:** Como administrador del sistema, quiero que existan roles diferenciados con permisos específicos, para que los usuarios regulares y administradores tengan acceso apropiado a las funcionalidades.

#### Acceptance Criteria

1. WHEN el sistema valida permisos THEN el sistema SHALL verificar el campo es_admin del token JWT
2. WHEN un usuario regular intenta acceder a rutas de administración THEN el sistema SHALL retornar error 403 con mensaje descriptivo
3. WHEN un administrador accede a cualquier ruta THEN el sistema SHALL permitir el acceso sin restricciones
4. WHEN se genera un token JWT THEN el sistema SHALL incluir el campo isAdmin en el payload
5. WHERE un endpoint requiere permisos de administrador THEN el sistema SHALL aplicar el middleware verifyAdmin

### Requirement 2: Middleware de Autorización

**User Story:** Como desarrollador, quiero middlewares de autorización reutilizables, para que pueda proteger rutas de forma consistente y mantenible.

#### Acceptance Criteria

1. WHEN se invoca el middleware verifyToken THEN el sistema SHALL validar la existencia y validez del token JWT
2. WHEN el token JWT es inválido o expirado THEN el sistema SHALL retornar error 401 con mensaje descriptivo
3. WHEN se invoca el middleware verifyAdmin THEN el sistema SHALL verificar que el usuario tenga es_admin igual a TRUE
4. WHEN un usuario sin permisos de admin intenta acceder a ruta protegida THEN el sistema SHALL retornar error 403
5. WHEN los middlewares se aplican en cadena THEN el sistema SHALL ejecutarlos en el orden correcto

### Requirement 3: Endpoints Protegidos por Rol

**User Story:** Como arquitecto del sistema, quiero que los endpoints estén protegidos según el rol requerido, para que solo usuarios autorizados puedan ejecutar operaciones sensibles.

#### Acceptance Criteria

1. WHEN un usuario regular accede a GET /api/usuarios/:id propio THEN el sistema SHALL permitir el acceso
2. WHEN un usuario regular accede a GET /api/usuarios/:id de otro usuario THEN el sistema SHALL retornar error 403
3. WHEN un administrador accede a cualquier GET /api/usuarios/:id THEN el sistema SHALL permitir el acceso
4. WHEN un usuario regular intenta DELETE /api/usuarios/:id THEN el sistema SHALL retornar error 403
5. WHEN un administrador ejecuta DELETE /api/usuarios/:id THEN el sistema SHALL eliminar el usuario

### Requirement 4: Sistema de Configuración de Usuario

**User Story:** Como usuario de la plataforma, quiero poder personalizar mis preferencias y configuraciones, para que la aplicación se adapte a mis necesidades.

#### Acceptance Criteria

1. WHEN un usuario crea su cuenta THEN el sistema SHALL crear un registro de configuración con valores por defecto
2. WHEN un usuario actualiza su configuración THEN el sistema SHALL validar los valores según el esquema definido
3. WHEN un usuario consulta su configuración THEN el sistema SHALL retornar solo su propia configuración
4. WHEN un administrador consulta configuraciones THEN el sistema SHALL permitir ver configuraciones de cualquier usuario
5. WHERE una configuración tiene opciones limitadas THEN el sistema SHALL validar que el valor esté en la lista permitida

### Requirement 5: Tabla de Configuraciones

**User Story:** Como administrador de base de datos, quiero una tabla estructurada para almacenar configuraciones de usuario, para que los datos estén organizados y sean fáciles de consultar.

#### Acceptance Criteria

1. WHEN se crea la tabla Configuraciones THEN el sistema SHALL incluir campos para notificaciones, privacidad, idioma y tema
2. WHEN se inserta una configuración THEN el sistema SHALL establecer una relación con la tabla Usuarios mediante id_usuario
3. WHEN se elimina un usuario THEN el sistema SHALL eliminar en cascada su configuración
4. WHEN se consulta una configuración THEN el sistema SHALL usar índices para optimizar la búsqueda por id_usuario
5. WHERE un campo tiene valores enumerados THEN el sistema SHALL usar tipo ENUM para garantizar integridad

### Requirement 6: Integración de Métodos de Pago

**User Story:** Como usuario de la plataforma, quiero poder realizar pagos usando PayPal o Mercado Pago, para que pueda acceder a funcionalidades premium o pagar por servicios.

#### Acceptance Criteria

1. WHEN un usuario inicia un pago THEN el sistema SHALL validar el método de pago seleccionado (paypal o mercadopago)
2. WHEN se procesa un pago con PayPal THEN el sistema SHALL usar la API de PayPal SDK para crear la orden
3. WHEN se procesa un pago con Mercado Pago THEN el sistema SHALL usar la API de Mercado Pago SDK para crear la preferencia
4. WHEN un pago se completa exitosamente THEN el sistema SHALL registrar la transacción en la tabla Pagos
5. WHEN un pago falla THEN el sistema SHALL retornar error descriptivo y registrar el intento fallido

### Requirement 7: Tabla de Pagos

**User Story:** Como administrador del sistema, quiero un registro completo de todas las transacciones de pago, para que pueda auditar y gestionar los pagos de la plataforma.

#### Acceptance Criteria

1. WHEN se crea la tabla Pagos THEN el sistema SHALL incluir campos para usuario, monto, método, estado y referencias externas
2. WHEN se registra un pago THEN el sistema SHALL almacenar el id de transacción del proveedor externo
3. WHEN se consulta el historial de pagos THEN el sistema SHALL permitir filtrar por usuario, método, estado y fechas
4. WHEN un administrador consulta pagos THEN el sistema SHALL mostrar todos los pagos de todos los usuarios
5. WHERE un usuario consulta sus pagos THEN el sistema SHALL mostrar solo sus propios pagos

### Requirement 8: Webhooks de Métodos de Pago

**User Story:** Como desarrollador, quiero recibir notificaciones de los proveedores de pago cuando cambia el estado de una transacción, para que el sistema se actualice automáticamente.

#### Acceptance Criteria

1. WHEN PayPal envía un webhook THEN el sistema SHALL validar la firma del webhook usando el SDK de PayPal
2. WHEN Mercado Pago envía un webhook THEN el sistema SHALL validar la firma del webhook usando el SDK de Mercado Pago
3. WHEN un webhook indica pago completado THEN el sistema SHALL actualizar el estado del pago a completado
4. WHEN un webhook indica pago fallido THEN el sistema SHALL actualizar el estado del pago a fallido
5. WHERE un webhook es inválido o no verificable THEN el sistema SHALL rechazar la petición y registrar el intento

### Requirement 9: Sistema de Mensajería Mejorado

**User Story:** Como usuario de la plataforma, quiero enviar y recibir mensajes de forma segura y eficiente, para que pueda comunicarme con otros músicos.

#### Acceptance Criteria

1. WHEN un usuario envía un mensaje THEN el sistema SHALL validar que el destinatario exista y no esté bloqueado
2. WHEN un usuario envía un mensaje THEN el sistema SHALL validar el tipo de contenido (texto, imagen, audio, video)
3. WHEN un mensaje contiene archivo multimedia THEN el sistema SHALL validar el tamaño y formato del archivo
4. WHEN un usuario consulta sus mensajes THEN el sistema SHALL retornar solo mensajes donde es remitente o destinatario
5. WHERE un usuario está bloqueado THEN el sistema SHALL impedir el envío de mensajes entre ambos usuarios

### Requirement 10: Conversaciones y Estado de Lectura

**User Story:** Como usuario de la plataforma, quiero ver mis conversaciones organizadas y saber qué mensajes no he leído, para que pueda gestionar mi comunicación eficientemente.

#### Acceptance Criteria

1. WHEN un usuario consulta sus conversaciones THEN el sistema SHALL agrupar mensajes por usuario interlocutor
2. WHEN se muestra una conversación THEN el sistema SHALL ordenar mensajes por fecha de envío ascendente
3. WHEN un usuario lee un mensaje THEN el sistema SHALL actualizar el campo estado_lectura a TRUE
4. WHEN se consulta una conversación THEN el sistema SHALL incluir el conteo de mensajes no leídos
5. WHERE un mensaje es del usuario actual THEN el sistema SHALL mostrar si fue leído por el destinatario

### Requirement 11: Validaciones de Mensajería

**User Story:** Como administrador del sistema, quiero que los mensajes sean validados antes de almacenarse, para que se mantenga la calidad y seguridad de la comunicación.

#### Acceptance Criteria

1. WHEN un mensaje de texto es enviado THEN el sistema SHALL validar que el contenido no esté vacío y tenga máximo 5000 caracteres
2. WHEN un mensaje de imagen es enviado THEN el sistema SHALL validar que el formato sea JPG, PNG o GIF y tamaño máximo 5MB
3. WHEN un mensaje de audio es enviado THEN el sistema SHALL validar que el formato sea MP3, WAV o OGG y tamaño máximo 10MB
4. WHEN un mensaje de video es enviado THEN el sistema SHALL validar que el formato sea MP4, WEBM o AVI y tamaño máximo 50MB
5. WHERE el contenido no cumple validaciones THEN el sistema SHALL retornar error 400 con detalles específicos

### Requirement 12: Bloqueo y Privacidad en Mensajería

**User Story:** Como usuario de la plataforma, quiero poder bloquear usuarios y controlar quién puede enviarme mensajes, para que pueda mantener mi privacidad y seguridad.

#### Acceptance Criteria

1. WHEN un usuario bloquea a otro THEN el sistema SHALL registrar el bloqueo en la tabla Bloqueos
2. WHEN un usuario bloqueado intenta enviar mensaje THEN el sistema SHALL retornar error 403 sin revelar el bloqueo
3. WHEN un usuario consulta mensajes THEN el sistema SHALL excluir mensajes de usuarios bloqueados
4. WHEN un usuario desbloquea a otro THEN el sistema SHALL eliminar el registro de bloqueo
5. WHERE un administrador consulta mensajes THEN el sistema SHALL mostrar todos los mensajes sin filtrar por bloqueos

### Requirement 13: Notificaciones de Mensajes

**User Story:** Como usuario de la plataforma, quiero recibir notificaciones cuando llegan nuevos mensajes, para que pueda responder oportunamente.

#### Acceptance Criteria

1. WHEN un usuario recibe un mensaje nuevo THEN el sistema SHALL crear una notificación en la tabla Notificaciones
2. WHEN un usuario consulta notificaciones THEN el sistema SHALL retornar solo notificaciones no leídas por defecto
3. WHEN un usuario marca una notificación como leída THEN el sistema SHALL actualizar el campo leida a TRUE
4. WHEN la configuración del usuario tiene notificaciones deshabilitadas THEN el sistema SHALL no crear notificaciones
5. WHERE un mensaje es de un usuario bloqueado THEN el sistema SHALL no crear notificación

### Requirement 14: Auditoría y Logs

**User Story:** Como administrador del sistema, quiero un registro de acciones críticas realizadas por usuarios, para que pueda auditar el uso del sistema y detectar problemas.

#### Acceptance Criteria

1. WHEN un usuario inicia sesión THEN el sistema SHALL registrar el evento en la tabla Logs con IP y timestamp
2. WHEN un administrador modifica datos de otro usuario THEN el sistema SHALL registrar la acción con detalles
3. WHEN se realiza un pago THEN el sistema SHALL registrar el evento con monto, método y resultado
4. WHEN un usuario es bloqueado o suspendido THEN el sistema SHALL registrar la acción y el motivo
5. WHERE un administrador consulta logs THEN el sistema SHALL permitir filtrar por usuario, acción, fecha y resultado

### Requirement 15: Configuración de Privacidad

**User Story:** Como usuario de la plataforma, quiero controlar quién puede ver mi perfil y contactarme, para que pueda mantener mi privacidad según mis preferencias.

#### Acceptance Criteria

1. WHEN un usuario configura visibilidad de perfil THEN el sistema SHALL validar que el valor sea publico, privado o solo_contactos
2. WHEN un perfil es privado THEN el sistema SHALL ocultar el perfil en búsquedas públicas
3. WHEN un perfil es solo_contactos THEN el sistema SHALL mostrar el perfil solo a usuarios con conversaciones previas
4. WHEN un usuario intenta ver un perfil privado THEN el sistema SHALL retornar error 403 si no tiene permisos
5. WHERE un administrador consulta perfiles THEN el sistema SHALL mostrar todos los perfiles sin restricciones de privacidad
