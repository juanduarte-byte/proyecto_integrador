# Implementación de Perfil y Configuración - JAMConnect

## ✅ Funcionalidades Implementadas

### 1. Módulo de Perfil
- **Ubicación**: Menú desplegable del usuario (Admin) → Perfil
- **Características**:
  - Ver información del perfil (nombre, apellido, email, teléfono, rol)
  - Editar nombre y apellido
  - Actualizar teléfono
  - Cambiar contraseña
  - Validación de contraseña actual antes de cambiar
  - Mensajes de éxito/error

### 2. Módulo de Configuración
- **Ubicación**: Menú desplegable del usuario (Admin) → Configuración
- **Características**:
  - **Configuración de Pagos**:
    - Habilitar/deshabilitar PayPal
    - Configurar credenciales de PayPal (Client ID, Secret)
    - Modo Sandbox para pruebas
    - Habilitar/deshabilitar Mercado Pago
    - Configurar credenciales de Mercado Pago (Access Token, Public Key)
  
  - **Configuración de Email**:
    - Servidor SMTP
    - Puerto
    - Usuario y contraseña
    - Conexión segura (TLS)
  
  - **Configuración General**:
    - Nombre del sitio
    - URL del sitio
    - Tamaño máximo de archivo (MB)
    - Tiempo de sesión (minutos)
  
  - **Seguridad**:
    - Requerir verificación de email
    - Autenticación de dos factores
    - Registrar intentos de inicio de sesión
  
  - **Información del Sistema**:
    - Versión del sistema
    - Estado de la base de datos
    - Última actualización
    - Total de usuarios registrados

## 📁 Archivos Creados/Modificados

### Frontend
- ✅ `src/public/modules/perfil.html` - Interfaz de perfil
- ✅ `src/public/js/perfil.js` - Lógica del perfil
- ✅ `src/public/modules/configuracion.html` - Interfaz de configuración
- ✅ `src/public/js/configuracion.js` - Lógica de configuración
- ✅ `src/public/js/dashboard.js` - Actualizado con event listeners

### Backend
- ✅ `src/routes/auth.js` - Agregados endpoints de perfil
- ✅ `src/controllers/authController.js` - Métodos getProfile y updateProfile
- ✅ `src/models/Usuario.js` - Métodos updateProfile y updatePassword
- ✅ `src/routes/configuraciones.js` - Endpoints de configuración del sistema
- ✅ `src/controllers/configuracionController.js` - Métodos getSystemConfig y saveSystemConfig

## 🔌 Endpoints API

### Perfil
```
GET  /api/auth/profile          - Obtener perfil del usuario autenticado
PUT  /api/auth/profile          - Actualizar perfil del usuario autenticado
```

### Configuración del Sistema
```
GET  /api/configuraciones/system/config  - Obtener configuración del sistema (admin)
POST /api/configuraciones/system/config  - Guardar configuración del sistema (admin)
```

## 🧪 Pruebas

### Probar Endpoints
```powershell
# Ejecutar script de prueba
./test-perfil-simple.ps1
```

### Probar en el Navegador
1. Iniciar sesión en el dashboard
2. Hacer clic en el menú desplegable "Admin" (esquina superior derecha)
3. Seleccionar "Perfil" para ver/editar el perfil
4. Seleccionar "Configuración" para ver/editar la configuración del sistema

## 📝 Ejemplo de Uso

### Actualizar Perfil
```javascript
// Request
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "nombre": "Juan",
  "apellido": "Pérez",
  "telefono": "+1234567890",
  "currentPassword": "contraseña_actual",
  "newPassword": "nueva_contraseña"
}

// Response
{
  "success": true,
  "message": "Perfil actualizado correctamente"
}
```

### Guardar Configuración del Sistema
```javascript
// Request
POST /api/configuraciones/system/config
Authorization: Bearer <token>
Content-Type: application/json

{
  "pagos": {
    "paypal": {
      "enabled": true,
      "clientId": "xxx",
      "secret": "xxx",
      "sandbox": true
    },
    "mercadopago": {
      "enabled": true,
      "accessToken": "xxx",
      "publicKey": "xxx"
    }
  },
  "email": {
    "host": "smtp.gmail.com",
    "port": 587,
    "user": "correo@ejemplo.com",
    "password": "xxx",
    "secure": true
  },
  "general": {
    "siteName": "JAMConnect",
    "siteUrl": "https://jamconnect.com",
    "maxUploadSize": 10,
    "sessionTimeout": 60
  },
  "security": {
    "requireEmailVerification": true,
    "enableTwoFactor": false,
    "logLoginAttempts": true
  }
}

// Response
{
  "success": true,
  "message": "Configuración del sistema guardada correctamente"
}
```

## 🔒 Seguridad

- Todos los endpoints requieren autenticación (Bearer token)
- Los endpoints de configuración del sistema requieren rol de administrador
- Las contraseñas se validan antes de permitir cambios
- Los campos sensibles (contraseñas, tokens) se limpian después de guardar
- El email no se puede modificar (campo readonly)

## 🎨 Interfaz de Usuario

### Perfil
- Formulario con campos editables
- Sección separada para cambio de contraseña
- Validación en tiempo real
- Mensajes de éxito/error con auto-cierre

### Configuración
- Organizado en secciones colapsables
- Switches para habilitar/deshabilitar funcionalidades
- Campos de contraseña ocultos por defecto
- Información del sistema en panel separado
- Diseño responsive con Bootstrap 5

## ✨ Características Adicionales

- **Auto-cierre de mensajes**: Los mensajes de éxito/error se cierran automáticamente después de 5 segundos
- **Validación de formularios**: Validación en el frontend antes de enviar
- **Feedback visual**: Indicadores de carga y estados
- **Responsive**: Funciona en dispositivos móviles y desktop
- **Accesibilidad**: Uso de iconos de Bootstrap Icons para mejor UX

## 🚀 Estado Actual

✅ **COMPLETADO Y FUNCIONANDO**

Ambos módulos (Perfil y Configuración) están completamente implementados y funcionando correctamente. Los endpoints del backend responden correctamente y la interfaz de usuario está lista para usar.

## 📅 Fecha de Implementación

2 de diciembre de 2025
