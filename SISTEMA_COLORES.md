# Sistema de Colores - JAMConnect

## 📋 Descripción General

Este documento describe el sistema de colores implementado en JAMConnect, diseñado para proporcionar una experiencia visual consistente, moderna y accesible en toda la aplicación.

## 🎨 Paleta de Colores Principal

### Colores Primarios (Teal/Verde Azulado)
El color principal de la marca es el **Teal (#009688)**, que transmite profesionalismo, creatividad y conexión.

```css
--primary-50: #e0f2f1   /* Muy claro - Fondos sutiles */
--primary-100: #b2dfdb  /* Claro - Hover states ligeros */
--primary-200: #80cbc4  /* Claro medio */
--primary-300: #4db6ac  /* Medio claro */
--primary-400: #26a69a  /* Medio */
--primary-500: #009688  /* Principal - Color de marca */
--primary-600: #00897b  /* Medio oscuro */
--primary-700: #00796b  /* Oscuro - Hover states */
--primary-800: #00695c  /* Muy oscuro */
--primary-900: #004d40  /* Más oscuro */
```

### Colores Secundarios (Blue Grey)
Complementan el color principal y se usan para elementos de UI neutros.

```css
--secondary-50: #eceff1   /* Muy claro - Bordes */
--secondary-100: #cfd8dc  /* Claro - Sidebar links */
--secondary-500: #607d8b  /* Principal secundario */
--secondary-700: #455a64  /* Oscuro */
--secondary-900: #263238  /* Muy oscuro - Sidebar bg */
```

## 🎯 Colores Temáticos por Módulo

Cada módulo de la aplicación tiene un color distintivo para facilitar la navegación visual:

| Módulo | Color | Variable | Uso |
|--------|-------|----------|-----|
| 🎵 Música | Rosa (#e91e63) | `--music-color` | Perfiles de músicos, instrumentos, géneros |
| 📅 Eventos | Púrpura (#9c27b0) | `--event-color` | Eventos, calendario, reservas |
| 💬 Mensajes | Azul (#2196f3) | `--message-color` | Chat, notificaciones, comunicación |
| 👤 Usuarios | Naranja (#ff9800) | `--user-color` | Gestión de usuarios, perfiles |
| 💳 Pagos | Verde (#4caf50) | `--payment-color` | Transacciones, facturación |
| ⚙️ Configuración | Gris Azul (#607d8b) | `--config-color` | Ajustes, administración |

## 🚦 Colores de Estado

### Success (Éxito)
```css
--success-50: #e8f5e9   /* Fondo claro */
--success-500: #4caf50  /* Principal */
--success-700: #388e3c  /* Oscuro */
```
**Uso:** Confirmaciones, operaciones exitosas, estados activos

### Warning (Advertencia)
```css
--warning-50: #fff3e0   /* Fondo claro */
--warning-500: #ff9800  /* Principal */
--warning-700: #f57c00  /* Oscuro */
```
**Uso:** Alertas, acciones que requieren atención, estados pendientes

### Error (Error)
```css
--error-50: #ffebee     /* Fondo claro */
--error-500: #f44336    /* Principal */
--error-700: #d32f2f    /* Oscuro */
```
**Uso:** Errores, validaciones fallidas, estados críticos

### Info (Información)
```css
--info-50: #e3f2fd      /* Fondo claro */
--info-500: #2196f3     /* Principal */
--info-700: #1976d2     /* Oscuro */
```
**Uso:** Información adicional, tooltips, ayuda contextual

## 🌈 Gradientes

Los gradientes añaden profundidad y modernidad a la interfaz:

```css
--gradient-primary: linear-gradient(135deg, #009688 0%, #00796b 100%)
--gradient-music: linear-gradient(135deg, #e91e63 0%, #c2185b 100%)
--gradient-event: linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)
--gradient-message: linear-gradient(135deg, #2196f3 0%, #1976d2 100%)
--gradient-dark: linear-gradient(135deg, #37474f 0%, #263238 100%)
```

## 💡 Clases Utilitarias

### Colores de Texto
```html
<span class="text-primary">Texto primario</span>
<span class="text-music">Texto música</span>
<span class="text-event">Texto evento</span>
<span class="text-success">Texto éxito</span>
```

### Fondos
```html
<div class="bg-primary">Fondo primario</div>
<div class="bg-gradient-music">Fondo con gradiente música</div>
<div class="bg-primary-light">Fondo primario claro</div>
```

### Bordes
```html
<div class="border border-primary">Borde primario</div>
<div class="border border-music">Borde música</div>
```

### Sombras
```html
<div class="shadow-primary">Sombra primaria</div>
<div class="shadow-music">Sombra música</div>
```

### Iconos
```html
<i class="bi bi-music-note icon-music"></i>
<i class="bi bi-calendar icon-event"></i>
<i class="bi bi-chat icon-message"></i>
```

## 🎴 Componentes con Colores

### Cards Temáticas
```html
<!-- Card de música -->
<div class="card card-music">
    <div class="card-header">
        <i class="bi bi-music-note"></i>
        Músicos
    </div>
    <div class="card-body">...</div>
</div>

<!-- Card de eventos -->
<div class="card card-event">
    <div class="card-header">
        <i class="bi bi-calendar"></i>
        Eventos
    </div>
    <div class="card-body">...</div>
</div>
```

### Stats Cards
```html
<!-- Stats card primaria -->
<div class="card stats-card stats-primary">
    <div class="card-body">
        <h3>150</h3>
        <p>Total Usuarios</p>
        <i class="bi bi-people fs-1"></i>
    </div>
</div>

<!-- Stats card música -->
<div class="card stats-card stats-music">
    <div class="card-body">
        <h3>89</h3>
        <p>Músicos Activos</p>
        <i class="bi bi-music-note fs-1"></i>
    </div>
</div>
```

### Botones
```html
<button class="btn btn-primary">Primario</button>
<button class="btn btn-music">Música</button>
<button class="btn btn-event">Evento</button>
<button class="btn btn-outline-primary">Outline</button>
```

### Badges/Chips
```html
<span class="badge badge-primary">Activo</span>
<span class="badge badge-music">Músico</span>
<span class="chip chip-event">Evento Próximo</span>
```

### Alertas
```html
<div class="alert alert-success">
    <i class="bi bi-check-circle"></i>
    Operación exitosa
</div>

<div class="alert alert-warning">
    <i class="bi bi-exclamation-triangle"></i>
    Atención requerida
</div>
```

### Tablas Temáticas
```html
<!-- Tabla de música -->
<table class="table table-hover table-music">
    <thead>
        <tr>
            <th>Nombre</th>
            <th>Instrumento</th>
        </tr>
    </thead>
    <tbody>...</tbody>
</table>

<!-- Tabla de eventos -->
<table class="table table-hover table-event">
    <thead>
        <tr>
            <th>Evento</th>
            <th>Fecha</th>
        </tr>
    </thead>
    <tbody>...</tbody>
</table>
```

### Indicadores de Estado
```html
<span class="status-indicator status-indicator-success"></span> Activo
<span class="status-indicator status-indicator-warning"></span> Pendiente
<span class="status-indicator status-indicator-error"></span> Error
```

### Progress Bars
```html
<div class="progress">
    <div class="progress-bar progress-bar-primary" style="width: 75%"></div>
</div>

<div class="progress">
    <div class="progress-bar progress-bar-music" style="width: 60%"></div>
</div>
```

## 🎭 Efectos Visuales

### Hover Effects
```html
<div class="hover-primary">Hover primario</div>
<div class="hover-music">Hover música</div>
<div class="hover-event">Hover evento</div>
```

### Glow Effects
```html
<div class="glow-primary">Brillo primario</div>
<div class="glow-music">Brillo música</div>
```

### Pulse Animations
```html
<div class="pulse-primary">Pulso primario</div>
<div class="pulse-music">Pulso música</div>
```

## 🌙 Modo Oscuro (User Auth)

Las páginas de autenticación de usuarios utilizan un esquema oscuro moderno:

```css
/* Fondo con gradiente oscuro */
background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);

/* Cards con glassmorphism */
background: rgba(26, 26, 26, 0.95);
backdrop-filter: blur(20px);

/* Inputs oscuros */
background: rgba(42, 42, 42, 0.8);
border: 2px solid rgba(0, 150, 136, 0.2);
```

## ♿ Accesibilidad

### Contraste
Todos los colores cumplen con WCAG 2.1 nivel AA:
- Texto sobre fondos claros: ratio mínimo 4.5:1
- Texto grande sobre fondos claros: ratio mínimo 3:1
- Elementos interactivos: ratio mínimo 3:1

### Estados de Focus
Todos los elementos interactivos tienen estados de focus visibles:
```css
*:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
}
```

### Reducción de Movimiento
Para usuarios sensibles al movimiento:
```css
@media (prefers-reduced-motion: reduce) {
    * {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
    }
}
```

## 📱 Responsive

Los colores se mantienen consistentes en todos los tamaños de pantalla, pero algunos efectos se simplifican en móviles para mejorar el rendimiento.

## 🔧 Personalización

Para cambiar el color principal de la aplicación, solo necesitas modificar las variables en `:root`:

```css
:root {
    --primary-500: #TU_COLOR_AQUI;
    --primary-700: #VERSION_OSCURA;
    /* Los demás colores se ajustarán automáticamente */
}
```

## 📚 Mejores Prácticas

1. **Usa variables CSS** en lugar de valores hardcoded
2. **Aplica colores temáticos** a módulos específicos para mejorar la navegación
3. **Mantén consistencia** usando las clases utilitarias proporcionadas
4. **Considera la accesibilidad** al elegir combinaciones de colores
5. **Usa gradientes con moderación** para elementos destacados
6. **Aplica sombras de color** para reforzar la identidad visual de cada módulo

## 🎨 Ejemplos de Uso Completo

### Dashboard con Stats Cards
```html
<div class="row">
    <div class="col-md-3">
        <div class="card stats-card stats-primary">
            <div class="card-body">
                <h3>150</h3>
                <p>Total Usuarios</p>
                <i class="bi bi-people fs-1"></i>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card stats-card stats-music">
            <div class="card-body">
                <h3>89</h3>
                <p>Músicos</p>
                <i class="bi bi-music-note fs-1"></i>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card stats-card stats-event">
            <div class="card-body">
                <h3>45</h3>
                <p>Eventos</p>
                <i class="bi bi-calendar fs-1"></i>
            </div>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card stats-card stats-message">
            <div class="card-body">
                <h3>234</h3>
                <p>Mensajes</p>
                <i class="bi bi-chat fs-1"></i>
            </div>
        </div>
    </div>
</div>
```

### Módulo de Música
```html
<div class="card card-music">
    <div class="card-header">
        <i class="bi bi-music-note"></i>
        Gestión de Músicos
    </div>
    <div class="card-body">
        <table class="table table-hover table-music">
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Instrumento</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Juan Pérez</td>
                    <td><span class="chip chip-music">Guitarra</span></td>
                    <td>
                        <span class="status-indicator status-indicator-success"></span>
                        Activo
                    </td>
                    <td>
                        <button class="btn btn-sm btn-music">Ver Perfil</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</div>
```

---

**Última actualización:** Diciembre 2024
**Versión:** 2.0
