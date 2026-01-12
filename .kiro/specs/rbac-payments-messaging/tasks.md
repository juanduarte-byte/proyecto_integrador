# Implementation Plan

- [x] 1. Configurar entorno y dependencias


  - Instalar dependencias necesarias (fast-check, paypal-rest-sdk, mercadopago)
  - Configurar variables de entorno para PayPal y Mercado Pago
  - Crear estructura de carpetas para nuevos módulos
  - _Requirements: All_




- [x] 2. Implementar middlewares de autorización mejorados



  - Actualizar middleware verifyToken para incluir manejo de errores mejorado
  - Crear middleware verifyAdmin para verificar permisos de administrador
  - Crear middleware verifyOwnerOrAdmin para recursos propios


  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4_





- [x] 2.1 Write property test for token verification

  - **Property 1: Token JWT contiene campo isAdmin**
  - **Validates: Requirements 1.4**


- [x] 2.2 Write property test for admin middleware

  - **Property 2: Middleware verifica permisos de admin**

  - **Validates: Requirements 1.1, 2.3**

- [x] 2.3 Write property test for regular user restrictions

  - **Property 3: Usuario regular no accede a rutas admin**


  - **Validates: Requirements 1.2, 2.4**

- [x] 2.4 Write property test for admin access

  - **Property 4: Administrador accede a todas las rutas**


  - **Validates: Requirements 1.3**

- [x] 2.5 Write property test for invalid tokens

  - **Property 5: Token inválido retorna 401**
  - **Validates: Requirements 2.2**



- [x] 3. Actualizar authController para incluir isAdmin en token

  - Modificar función de generación de token JWT
  - Incluir campo isAdmin basado en es_admin de la base de datos
  - Actualizar respuesta de login y register

  - _Requirements: 1.4_




- [x] 4. Crear migración y modelo de Configuraciones



  - Crear archivo de migración 002_create_configuraciones.sql
  - Implementar modelo Configuracion.js con métodos CRUD
  - Implementar validaciones de configuración


  - _Requirements: 4.1, 4.2, 4.5, 5.1, 5.2, 5.3_


- [x] 4.1 Write property test for default configuration creation

  - **Property 10: Creación automática de configuración**



  - **Validates: Requirements 4.1**

- [x] 4.2 Write property test for configuration validation

  - **Property 11: Validación de valores de configuración**
  - **Validates: Requirements 4.2, 4.5**

- [x] 4.3 Write property test for configuration cascade delete

  - **Property 15: Eliminación en cascada de configuración**
  - **Validates: Requirements 5.3**

- [ ] 5. Crear controlador y rutas de Configuraciones
  - Implementar configuracionController.js con operaciones CRUD
  - Crear rutas /api/configuraciones con protección por rol
  - Aplicar middleware verifyOwnerOrAdmin
  - _Requirements: 4.3, 4.4_

- [ ] 5.1 Write property test for user configuration access
  - **Property 12: Usuario solo consulta su configuración**
  - **Validates: Requirements 4.3**

- [ ] 5.2 Write property test for admin configuration access
  - **Property 13: Administrador consulta cualquier configuración**
  - **Validates: Requirements 4.4**

- [ ] 6. Integrar creación de configuración en registro de usuario
  - Modificar authController.register para crear configuración por defecto
  - Usar transacción para garantizar atomicidad
  - Manejar errores de creación de configuración
  - _Requirements: 4.1_

- [ ] 7. Crear migración y modelo de Pagos
  - Crear archivo de migración 003_create_pagos.sql
  - Implementar modelo Pago.js con métodos CRUD
  - Implementar métodos de filtrado y búsqueda
  - _Requirements: 7.1, 7.2, 7.3_

- [ ] 7.1 Write property test for payment registration
  - **Property 17: Registro de pago exitoso**
  - **Validates: Requirements 6.4**

- [ ] 7.2 Write property test for failed payment registration
  - **Property 18: Registro de pago fallido**
  - **Validates: Requirements 6.5**

- [ ] 7.3 Write property test for external transaction ID storage
  - **Property 19: Almacenamiento de ID de transacción externa**
  - **Validates: Requirements 7.2**

- [ ] 8. Implementar servicio de PayPal
  - Crear PayPalService.js con SDK de PayPal
  - Implementar método createPayment para crear órdenes
  - Implementar método executePayment para completar pagos
  - Implementar validación de webhooks de PayPal
  - _Requirements: 6.2, 8.1_

- [ ] 8.1 Write unit test for PayPal payment creation
  - Test de integración con API de PayPal en modo sandbox
  - _Requirements: 6.2_

- [ ] 8.2 Write property test for PayPal webhook validation
  - **Property 22: Validación de webhook PayPal**
  - **Validates: Requirements 8.1**

- [ ] 9. Implementar servicio de Mercado Pago
  - Crear MercadoPagoService.js con SDK de Mercado Pago
  - Implementar método createPreference para crear preferencias
  - Implementar método getPaymentInfo para consultar estado
  - Implementar validación de webhooks de Mercado Pago
  - _Requirements: 6.3, 8.2_

- [ ] 9.1 Write unit test for Mercado Pago preference creation
  - Test de integración con API de Mercado Pago en modo sandbox
  - _Requirements: 6.3_

- [ ] 9.2 Write property test for Mercado Pago webhook validation
  - **Property 23: Validación de webhook Mercado Pago**
  - **Validates: Requirements 8.2**

- [ ] 10. Crear controlador y rutas de Pagos
  - Implementar pagoController.js con métodos de procesamiento
  - Crear endpoint POST /api/pagos para iniciar pago
  - Crear endpoint GET /api/pagos para consultar historial
  - Aplicar middleware verifyToken y validaciones
  - _Requirements: 6.1, 6.4, 6.5, 7.3, 7.4, 7.5_

- [ ] 10.1 Write property test for payment method validation
  - **Property 16: Validación de método de pago**
  - **Validates: Requirements 6.1**




- [ ] 10.2 Write property test for user payment filtering
  - **Property 20: Filtrado de pagos por usuario**
  - **Validates: Requirements 7.5**



- [ ] 10.3 Write property test for admin payment access
  - **Property 21: Administrador consulta todos los pagos**
  - **Validates: Requirements 7.4**

- [ ] 11. Implementar endpoints de webhooks
  - Crear endpoint POST /api/webhooks/paypal

  - Crear endpoint POST /api/webhooks/mercadopago
  - Implementar validación de firmas
  - Actualizar estado de pagos según notificaciones

  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 11.1 Write property test for webhook payment completion

  - **Property 24: Actualización de estado por webhook completado**
  - **Validates: Requirements 8.3**


- [ ] 11.2 Write property test for webhook payment failure
  - **Property 25: Actualización de estado por webhook fallido**
  - **Validates: Requirements 8.4**


- [ ] 11.3 Write property test for invalid webhook rejection
  - **Property 26: Rechazo de webhook inválido**

  - **Validates: Requirements 8.5**

- [x] 12. Crear migración para actualizar tabla Mensajes

  - Crear archivo de migración 006_update_mensajes.sql
  - Agregar campos tamano_archivo, formato_archivo, ruta_archivo
  - Agregar índices para optimización

  - _Requirements: 9.3_




- [ ] 13. Mejorar modelo de Mensaje con validaciones
  - Actualizar Mensaje.js con método validate
  - Implementar validaciones por tipo de contenido
  - Implementar método areBlocked para verificar bloqueos
  - Implementar métodos de conversación


  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 10.1, 10.2_


- [x] 13.1 Write property test for recipient and block validation



  - **Property 27: Validación de destinatario y bloqueo**
  - **Validates: Requirements 9.1**

- [ ] 13.2 Write property test for content type validation
  - **Property 28: Validación de tipo de contenido**
  - **Validates: Requirements 9.2**



- [x] 13.3 Write property test for multimedia file validation

  - **Property 29: Validación de archivos multimedia**
  - **Validates: Requirements 9.3**


- [ ] 13.4 Write property test for text message validation
  - **Property 37: Validación de longitud de texto**
  - **Validates: Requirements 11.1**


- [ ] 13.5 Write property test for image validation
  - **Property 38: Validación de formato de imagen**

  - **Validates: Requirements 11.2**

- [ ] 13.6 Write property test for audio validation
  - **Property 39: Validación de formato de audio**
  - **Validates: Requirements 11.3**

- [ ] 13.7 Write property test for video validation
  - **Property 40: Validación de formato de video**
  - **Validates: Requirements 11.4**

- [ ] 13.8 Write property test for validation error messages
  - **Property 41: Error descriptivo en validación**
  - **Validates: Requirements 11.5**

- [ ] 14. Actualizar controlador de Mensajes
  - Modificar mensajeController.create con validaciones
  - Implementar verificación de bloqueos antes de enviar
  - Agregar manejo de archivos multimedia
  - Implementar filtrado por usuario autenticado
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [ ] 14.1 Write property test for user message access
  - **Property 30: Usuario solo consulta sus mensajes**
  - **Validates: Requirements 9.4**

- [ ] 14.2 Write property test for block prevents messages
  - **Property 31: Bloqueo impide mensajes**
  - **Validates: Requirements 9.5**

- [ ] 15. Implementar endpoints de conversaciones
  - Crear endpoint GET /api/conversaciones para listar conversaciones
  - Crear endpoint GET /api/conversaciones/:userId para ver conversación específica
  - Implementar agrupación y ordenamiento de mensajes
  - Incluir conteo de mensajes no leídos
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [ ] 15.1 Write property test for conversation grouping
  - **Property 32: Agrupación de conversaciones**
  - **Validates: Requirements 10.1**

- [ ] 15.2 Write property test for message ordering
  - **Property 33: Ordenamiento de mensajes**
  - **Validates: Requirements 10.2**

- [ ] 15.3 Write property test for read status update
  - **Property 34: Actualización de estado de lectura**
  - **Validates: Requirements 10.3**

- [ ] 15.4 Write property test for unread count
  - **Property 35: Conteo de mensajes no leídos**
  - **Validates: Requirements 10.4**

- [ ] 15.5 Write property test for read indicator
  - **Property 36: Indicador de lectura para remitente**
  - **Validates: Requirements 10.5**

- [ ] 16. Implementar funcionalidad de bloqueo mejorada
  - Actualizar bloqueoController con validaciones
  - Implementar verificación de bloqueo en mensajería
  - Agregar filtrado de mensajes bloqueados
  - Implementar desbloqueo
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [ ] 16.1 Write property test for block registration
  - **Property 42: Registro de bloqueo**
  - **Validates: Requirements 12.1**

- [ ] 16.2 Write property test for blocked message attempt
  - **Property 43: Mensaje bloqueado retorna 403**
  - **Validates: Requirements 12.2**

- [ ] 16.3 Write property test for blocked message exclusion
  - **Property 44: Exclusión de mensajes bloqueados**
  - **Validates: Requirements 12.3**

- [ ] 16.4 Write property test for unblock
  - **Property 45: Eliminación de bloqueo**
  - **Validates: Requirements 12.4**

- [ ] 16.5 Write property test for admin message access
  - **Property 46: Administrador ve todos los mensajes**
  - **Validates: Requirements 12.5**

- [ ] 17. Crear migración y modelo de Notificaciones
  - Crear archivo de migración 004_create_notificaciones.sql
  - Implementar modelo Notificacion.js con métodos CRUD
  - Implementar métodos de filtrado y marcado como leída
  - _Requirements: 13.1, 13.2, 13.3_

- [ ] 17.1 Write property test for notification creation
  - **Property 47: Creación de notificación por mensaje**
  - **Validates: Requirements 13.1**

- [ ] 17.2 Write property test for unread notifications query
  - **Property 48: Consulta de notificaciones no leídas**
  - **Validates: Requirements 13.2**

- [ ] 17.3 Write property test for mark notification as read
  - **Property 49: Marcar notificación como leída**
  - **Validates: Requirements 13.3**

- [ ] 18. Integrar notificaciones en mensajería
  - Modificar mensajeController.create para crear notificación
  - Verificar configuración de notificaciones del usuario
  - Verificar que no haya bloqueo antes de notificar
  - _Requirements: 13.1, 13.4, 13.5_

- [ ] 18.1 Write property test for notification configuration respect
  - **Property 50: Respeto de configuración de notificaciones**
  - **Validates: Requirements 13.4**

- [ ] 18.2 Write property test for blocked user notification
  - **Property 51: No notificar mensajes de bloqueados**
  - **Validates: Requirements 13.5**

- [ ] 19. Crear controlador y rutas de Notificaciones
  - Implementar notificacionController.js
  - Crear endpoint GET /api/notificaciones
  - Crear endpoint PUT /api/notificaciones/:id/read
  - Crear endpoint PUT /api/notificaciones/read-all
  - _Requirements: 13.2, 13.3_

- [ ] 20. Crear migración y modelo de Logs
  - Crear archivo de migración 005_create_logs.sql
  - Implementar modelo Log.js con métodos de creación y consulta
  - Implementar filtros avanzados para logs
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [ ] 20.1 Write property test for login log
  - **Property 52: Log de inicio de sesión**
  - **Validates: Requirements 14.1**

- [ ] 20.2 Write property test for admin modification log
  - **Property 53: Log de modificación por admin**
  - **Validates: Requirements 14.2**

- [ ] 20.3 Write property test for payment log
  - **Property 54: Log de pago**
  - **Validates: Requirements 14.3**

- [ ] 20.4 Write property test for block/suspension log
  - **Property 55: Log de bloqueo/suspensión**
  - **Validates: Requirements 14.4**

- [ ] 20.5 Write property test for log filtering
  - **Property 56: Filtrado de logs por admin**
  - **Validates: Requirements 14.5**

- [ ] 21. Integrar logging en acciones críticas
  - Agregar logging en authController.login
  - Agregar logging en usuarioController.update (cuando es admin)
  - Agregar logging en pagoController
  - Agregar logging en bloqueoController
  - Crear middleware de logging automático
  - _Requirements: 14.1, 14.2, 14.3, 14.4_

- [ ] 22. Crear controlador y rutas de Logs (solo admin)
  - Implementar logController.js
  - Crear endpoint GET /api/logs con filtros
  - Aplicar middleware verifyAdmin
  - Implementar paginación
  - _Requirements: 14.5_

- [ ] 23. Implementar control de privacidad de perfiles
  - Actualizar modelo Perfil.js con verificación de visibilidad
  - Implementar método canViewProfile
  - Modificar perfilController para aplicar restricciones
  - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_

- [ ] 23.1 Write property test for profile visibility validation
  - **Property 57: Validación de visibilidad de perfil**
  - **Validates: Requirements 15.1**

- [ ] 23.2 Write property test for private profile hiding
  - **Property 58: Ocultamiento de perfil privado**
  - **Validates: Requirements 15.2**

- [ ] 23.3 Write property test for contacts-only profile
  - **Property 59: Perfil solo_contactos**
  - **Validates: Requirements 15.3**

- [ ] 23.4 Write property test for private profile access denial
  - **Property 60: Acceso denegado a perfil privado**
  - **Validates: Requirements 15.4**

- [ ] 23.5 Write property test for admin profile access
  - **Property 61: Administrador ve todos los perfiles**
  - **Validates: Requirements 15.5**

- [ ] 24. Actualizar rutas de usuarios con autorización mejorada
  - Aplicar verifyOwnerOrAdmin en GET /api/usuarios/:id
  - Aplicar verifyAdmin en DELETE /api/usuarios/:id
  - Aplicar verifyAdmin en PUT /api/usuarios/:id (cuando modifica otro usuario)
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 24.1 Write property test for user resource access
  - **Property 6: Usuario solo accede a sus propios recursos**
  - **Validates: Requirements 3.2**




- [ ] 24.2 Write property test for admin user resource access
  - **Property 7: Administrador accede a cualquier recurso de usuario**
  - **Validates: Requirements 3.3**

- [ ] 24.3 Write property test for user delete restriction
  - **Property 8: Usuario regular no puede eliminar usuarios**
  - **Validates: Requirements 3.4**

- [ ] 24.4 Write property test for admin user delete
  - **Property 9: Administrador puede eliminar usuarios**
  - **Validates: Requirements 3.5**

- [ ] 25. Implementar middleware de manejo de errores global
  - Crear middleware errorHandler
  - Implementar formato estandarizado de errores
  - Integrar logging de errores
  - Aplicar en app.js
  - _Requirements: All (error handling)_

- [ ] 26. Crear validaciones con express-validator
  - Crear validaciones para configuraciones
  - Crear validaciones para pagos
  - Crear validaciones para mensajes
  - Aplicar en rutas correspondientes
  - _Requirements: 4.2, 6.1, 9.2, 11.1, 11.2, 11.3, 11.4_

- [ ] 27. Checkpoint - Ejecutar todas las migraciones
  - Aplicar migración 002_create_configuraciones.sql
  - Aplicar migración 003_create_pagos.sql
  - Aplicar migración 004_create_notificaciones.sql
  - Aplicar migración 005_create_logs.sql
  - Aplicar migración 006_update_mensajes.sql
  - Verificar integridad de la base de datos
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 28. Configurar webhooks en PayPal y Mercado Pago
  - Crear webhook en PayPal Dashboard apuntando a /api/webhooks/paypal
  - Crear webhook en Mercado Pago Dashboard apuntando a /api/webhooks/mercadopago
  - Guardar webhook IDs en variables de entorno
  - Probar recepción de webhooks
  - _Requirements: 8.1, 8.2_

- [ ] 29. Crear scripts de seed para datos de prueba
  - Crear script para generar usuarios de prueba (admin y regulares)
  - Crear script para generar configuraciones
  - Crear script para generar mensajes de prueba
  - Crear script para generar pagos de prueba
  - _Requirements: All (testing)_

- [ ] 30. Documentar APIs con Swagger
  - Documentar endpoints de configuraciones
  - Documentar endpoints de pagos
  - Documentar endpoints de webhooks
  - Documentar endpoints de conversaciones
  - Documentar endpoints de notificaciones
  - Documentar endpoints de logs
  - _Requirements: All_

- [ ] 31. Crear tests de integración end-to-end
  - Test de flujo completo de registro y configuración
  - Test de flujo completo de pago con PayPal
  - Test de flujo completo de pago con Mercado Pago
  - Test de flujo completo de mensajería
  - Test de flujo completo de bloqueo
  - _Requirements: All_

- [ ] 32. Optimizar queries de base de datos
  - Analizar queries lentas con EXPLAIN
  - Agregar índices faltantes
  - Optimizar consultas de conversaciones
  - Optimizar consultas de logs
  - _Requirements: Performance_

- [ ] 33. Implementar rate limiting específico
  - Rate limiting para endpoints de pago
  - Rate limiting para envío de mensajes
  - Rate limiting para creación de notificaciones
  - _Requirements: Security_

- [ ] 34. Crear documentación de deployment
  - Documentar proceso de deployment
  - Documentar configuración de variables de entorno
  - Documentar proceso de migraciones
  - Documentar configuración de webhooks
  - Crear checklist de deployment
  - _Requirements: Deployment_

- [ ] 35. Final Checkpoint - Verificación completa
  - Ejecutar todos los tests (unit y property)
  - Verificar cobertura de tests (>80%)
  - Probar todos los endpoints manualmente
  - Verificar logs y auditoría
  - Verificar webhooks de pagos
  - Ensure all tests pass, ask the user if questions arise.
