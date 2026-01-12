# 🛡️ Sistema de Validaciones - JAMConnect

## 📋 Descripción General

Sistema completo de validación frontend para garantizar la integridad de datos en toda la aplicación JAMConnect. Incluye validaciones en tiempo real, feedback visual y mensajes de error claros.

## 📁 Archivos del Sistema

- **`src/public/js/validation.js`** - Lógica de validación reutilizable
- **`src/public/css/validation.css`** - Estilos para feedback visual

## 🚀 Uso Básico

### 1. Incluir los archivos en tu HTML

```html
<link rel="stylesheet" href="css/validation.css">
<script src="js/validation.js"></script>
```

### 2. Validar un campo individual

```javascript
// Validar email
const emailResult = Validation.email.validate('usuario@ejemplo.com');
if (!emailResult.valid) {
    console.log(emailResult.errors); // Array de errores
}

// Validar contraseña
const passwordResult = Validation.password.validate('MiPass123!');
if (!passwordResult.valid) {
    console.log(passwordResult.errors);
}

// Validar nombre
const nameResult = Validation.name.validate('Juan Pérez', 'nombre completo');
if (!nameResult.valid) {
    console.log(nameResult.errors);
}
```

### 3. Validar formulario completo

```javascript
const formData = {
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
    fullName: document.getElementById('fullName').value
};

const rules = {
    email: { type: 'email' },
    password: { type: 'password' },
    fullName: { type: 'name', fieldName: 'nombre completo' }
};

const result = Validation.validateForm(formData, rules);

if (!result.valid) {
    // Mostrar errores
    for (const [field, errors] of Object.entries(result.errors)) {
        Validation.ui.showError(field, errors[0]);
    }
}
```

## 📝 Tipos de Validación Disponibles

### 1. Email

```javascript
Validation.email.validate(email)
```

**Validaciones:**
- Formato válido de email
- Máximo 255 caracteres

**Ejemplo:**
```javascript
const result = Validation.email.validate('usuario@ejemplo.com');
// { valid: true, errors: [] }
```

### 2. Contraseña

```javascript
Validation.password.validate(password)
```

**Validaciones:**
- Mínimo 8 caracteres
- Máximo 255 caracteres
- Al menos una mayúscula
- Al menos una minúscula
- Al menos un número
- Al menos un carácter especial

**Ejemplo:**
```javascript
const result = Validation.password.validate('MiPass123!');
// { valid: true, errors: [] }

// Verificar fortaleza
const strength = Validation.password.checkStrength('MiPass123!');
// 'weak', 'medium', o 'strong'
```

### 3. Nombre

```javascript
Validation.name.validate(name, fieldName)
```

**Validaciones:**
- Mínimo 3 caracteres
- Máximo 255 caracteres
- Solo letras, espacios, acentos y apóstrofes
- Sin espacios múltiples consecutivos

**Ejemplo:**
```javascript
const result = Validation.name.validate('Juan Pérez', 'nombre completo');
// { valid: true, errors: [] }
```

### 4. Teléfono

```javascript
Validation.phone.validate(phone, required)
```

**Validaciones:**
- Formato válido (números, espacios, guiones, paréntesis, +)
- Mínimo 7 dígitos
- Máximo 15 dígitos

**Ejemplo:**
```javascript
const result = Validation.phone.validate('+1 (555) 123-4567', false);
// { valid: true, errors: [] }
```

### 5. Texto General

```javascript
Validation.text.validate(text, fieldName, minLength, maxLength, required)
```

**Ejemplo:**
```javascript
const result = Validation.text.validate(
    'Descripción del evento',
    'Descripción',
    10,
    500,
    true
);
```

### 6. Número

```javascript
Validation.number.validate(value, fieldName, min, max, required)
```

**Ejemplo:**
```javascript
const result = Validation.number.validate(25, 'Edad', 18, 100, true);
// { valid: true, errors: [] }
```

### 7. Fecha

```javascript
Validation.date.validate(dateString, fieldName, required)
```

**Utilidades adicionales:**
```javascript
Validation.date.isFuture('2025-12-31'); // true/false
Validation.date.isPast('2020-01-01'); // true/false
```

### 8. URL

```javascript
Validation.url.validate(url, required)
```

**Ejemplo:**
```javascript
const result = Validation.url.validate('https://ejemplo.com', false);
// { valid: true, errors: [] }
```

## 🎨 Feedback Visual

### Mostrar Error

```javascript
Validation.ui.showError('email', 'El correo electrónico es inválido');
```

### Mostrar Éxito

```javascript
Validation.ui.showSuccess('email');
```

### Limpiar Validación

```javascript
Validation.ui.clearValidation('email');
```

### Mostrar Alerta

```javascript
Validation.ui.showAlert('Formulario enviado correctamente', 'success');
Validation.ui.showAlert('Error al procesar', 'danger');
Validation.ui.showAlert('Atención requerida', 'warning');
Validation.ui.showAlert('Información importante', 'info');
```

## 💡 Ejemplos Completos

### Formulario de Registro

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <link rel="stylesheet" href="css/validation.css">
</head>
<body>
    <div id="alertContainer"></div>
    
    <form id="registerForm">
        <div class="mb-3">
            <label for="email">Email</label>
            <input type="email" class="form-control" id="email" required>
            <div class="invalid-feedback"></div>
        </div>
        
        <div class="mb-3">
            <label for="password">Contraseña</label>
            <input type="password" class="form-control" id="password" required>
            <div class="password-requirements">
                <small><strong>La contraseña debe contener:</strong></small>
                <small id="req-length"><i class="bi bi-circle"></i> Mínimo 8 caracteres</small>
                <small id="req-uppercase"><i class="bi bi-circle"></i> Una mayúscula</small>
                <small id="req-lowercase"><i class="bi bi-circle"></i> Una minúscula</small>
                <small id="req-number"><i class="bi bi-circle"></i> Un número</small>
                <small id="req-special"><i class="bi bi-circle"></i> Un carácter especial</small>
            </div>
            <div class="invalid-feedback"></div>
        </div>
        
        <button type="submit" class="btn btn-primary">Registrar</button>
    </form>
    
    <script src="js/validation.js"></script>
    <script>
        // Validación en tiempo real de contraseña
        const passwordInput = document.getElementById('password');
        
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            
            // Actualizar requisitos visuales
            document.getElementById('req-length').classList.toggle('valid', password.length >= 8);
            document.getElementById('req-uppercase').classList.toggle('valid', /[A-Z]/.test(password));
            document.getElementById('req-lowercase').classList.toggle('valid', /[a-z]/.test(password));
            document.getElementById('req-number').classList.toggle('valid', /[0-9]/.test(password));
            document.getElementById('req-special').classList.toggle('valid', /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password));
        });
        
        // Validación al enviar
        document.getElementById('registerForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                email: document.getElementById('email').value,
                password: document.getElementById('password').value
            };
            
            const rules = {
                email: { type: 'email' },
                password: { type: 'password' }
            };
            
            const result = Validation.validateForm(formData, rules);
            
            if (!result.valid) {
                for (const [field, errors] of Object.entries(result.errors)) {
                    Validation.ui.showError(field, errors[0]);
                }
                return;
            }
            
            // Formulario válido, enviar datos
            Validation.ui.showAlert('Registro exitoso', 'success');
        });
    </script>
</body>
</html>
```

### Formulario de Creación de Evento

```javascript
document.getElementById('eventForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        date: document.getElementById('date').value,
        capacity: document.getElementById('capacity').value,
        price: document.getElementById('price').value
    };
    
    const rules = {
        title: { 
            type: 'text', 
            fieldName: 'Título',
            minLength: 5,
            maxLength: 100,
            required: true
        },
        description: { 
            type: 'text', 
            fieldName: 'Descripción',
            minLength: 20,
            maxLength: 1000,
            required: true
        },
        date: { 
            type: 'date', 
            fieldName: 'Fecha',
            required: true
        },
        capacity: { 
            type: 'number', 
            fieldName: 'Capacidad',
            min: 1,
            max: 10000,
            required: true
        },
        price: { 
            type: 'number', 
            fieldName: 'Precio',
            min: 0,
            max: 999999,
            required: true
        }
    };
    
    const result = Validation.validateForm(formData, rules);
    
    if (!result.valid) {
        // Mostrar todos los errores
        for (const [field, errors] of Object.entries(result.errors)) {
            Validation.ui.showError(field, errors.join(', '));
        }
        
        Validation.ui.showAlert('Por favor corrige los errores en el formulario', 'danger');
        return;
    }
    
    // Validación adicional: fecha futura
    if (!Validation.date.isFuture(formData.date)) {
        Validation.ui.showError('date', 'La fecha debe ser futura');
        return;
    }
    
    // Formulario válido
    console.log('Datos válidos:', formData);
});
```

## 🎯 Aplicar en Módulos Existentes

### Módulo de Usuarios

**Campos a validar:**
- Nombre completo (name)
- Email (email)
- Teléfono (phone, opcional)
- Contraseña (password, solo en creación/cambio)

### Módulo de Músicos

**Campos a validar:**
- Nombre artístico (text, 3-100 caracteres)
- Biografía (text, 50-1000 caracteres)
- Instrumentos (text, requerido)
- Géneros (text, requerido)
- Experiencia (number, 0-100 años)
- Tarifa por hora (number, 0-999999)

### Módulo de Eventos

**Campos a validar:**
- Título (text, 5-100 caracteres)
- Descripción (text, 20-1000 caracteres)
- Fecha (date, futura)
- Ubicación (text, 5-200 caracteres)
- Capacidad (number, 1-10000)
- Precio (number, 0-999999)

### Módulo de Mensajes

**Campos a validar:**
- Asunto (text, 3-100 caracteres, opcional)
- Contenido (text, 1-2000 caracteres)

### Módulo de Pagos

**Campos a validar:**
- Monto (number, > 0)
- Método de pago (text, requerido)
- Descripción (text, opcional)

## 🔧 Personalización

### Agregar Nueva Validación

```javascript
Validation.customField = {
    validate(value) {
        const errors = [];
        
        // Tu lógica de validación
        if (!value) {
            errors.push('El campo es obligatorio');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
};
```

### Modificar Mensajes de Error

Edita los mensajes en `validation.js` según tus necesidades.

## ✅ Checklist de Implementación

Para cada formulario en la aplicación:

- [ ] Incluir `validation.css` y `validation.js`
- [ ] Agregar IDs a todos los inputs
- [ ] Agregar `<div class="invalid-feedback"></div>` después de cada input
- [ ] Implementar validación en tiempo real (opcional pero recomendado)
- [ ] Implementar validación al enviar formulario
- [ ] Mostrar feedback visual con `Validation.ui`
- [ ] Probar todos los casos de error
- [ ] Probar caso de éxito

## 📚 Formularios que Necesitan Validación

### Admin Dashboard
- [x] Registro de admin (`register.html`)
- [x] Login de admin (`login.html`)
- [ ] Crear usuario
- [ ] Editar usuario
- [ ] Crear músico
- [ ] Editar músico
- [ ] Crear evento
- [ ] Editar evento
- [ ] Enviar mensaje
- [ ] Configuración de perfil
- [ ] Configuración del sistema

### User Dashboard
- [x] Registro de usuario (`user-register.html`)
- [ ] Login de usuario (`user-login.html`)
- [ ] Editar perfil
- [ ] Buscar músicos
- [ ] Reservar evento
- [ ] Enviar mensaje
- [ ] Formulario de contacto

## 🎨 Estilos Incluidos

- Estados de validación (válido/inválido)
- Iconos de feedback
- Requisitos de contraseña con checks
- Indicador de fortaleza de contraseña
- Alertas de validación
- Tooltips
- Contador de caracteres
- Animaciones suaves

## 🚀 Próximos Pasos

1. Aplicar validaciones a todos los formularios del admin dashboard
2. Aplicar validaciones a todos los formularios del user dashboard
3. Agregar validaciones a modales de creación/edición
4. Implementar validación de archivos (imágenes, documentos)
5. Agregar validación de campos dependientes

---

**Última actualización:** Diciembre 2024
**Versión:** 1.0
