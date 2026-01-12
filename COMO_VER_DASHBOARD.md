# Cómo Ver el Dashboard Musical con Tema Oscuro

## Opción 1: Abrir Directamente (Modo Demo)

1. Abre el archivo: `JAMConnect_admins/src/public/user-dashboard.html` en tu navegador
2. El dashboard se abrirá automáticamente en modo DEMO
3. Verás el fondo negro con texto blanco y el tema musical completo

## Opción 2: Con Servidor

Si tienes el servidor corriendo:

```powershell
cd JAMConnect_admins
node app.js
```

Luego abre: `http://localhost:3000/user-dashboard.html`

## Qué Deberías Ver

### Tema Oscuro
- **Fondo**: Negro (#0a0a0a)
- **Texto**: Blanco (#ffffff)
- **Acento**: Verde Spotify (#1db954)
- **Sin emojis**: Solo iconos de Bootstrap

### Pestañas Implementadas

1. **Inicio**
   - Hero section verde
   - 4 tarjetas de estadísticas
   - Acciones rápidas
   - Notificaciones
   - Próximos eventos
   - Feed de actividad

2. **Mi Perfil**
   - Avatar grande
   - Instrumentos
   - Géneros musicales
   - Muestras de audio

3. **Descubrir**
   - Carrusel con 6 músicos
   - Filtros de búsqueda
   - Tarjetas detalladas con ratings

4. **Mensajes**
   - 4 conversaciones
   - Contactos sugeridos
   - Indicadores de no leídos

5. **Eventos**
   - 4 eventos completos
   - Filtros
   - Eventos confirmados

6. **Referencias**
   - Rating 4.8/5
   - 3 métricas
   - Reviews recientes
   - Valorar conexiones

## Solución de Problemas

### Si no ves nada (pantalla en blanco):
1. Abre la consola del navegador (F12)
2. Busca errores en la pestaña "Console"
3. Verifica que los archivos CSS y JS se carguen correctamente en la pestaña "Network"

### Si ves fondo blanco en lugar de negro:
1. Verifica que el archivo `user-dashboard-musical.css` se esté cargando
2. Abre las herramientas de desarrollador (F12)
3. Ve a la pestaña "Elements" o "Inspector"
4. Verifica que el `<body>` tenga `background: #0a0a0a`

### Si te redirige al login:
- Esto ya no debería pasar, el modo demo está activado
- Si pasa, borra el localStorage y recarga la página

## Archivos Importantes

- **HTML**: `src/public/user-dashboard.html`
- **CSS**: `src/public/css/user-dashboard-musical.css`
- **JS**: `src/public/js/user-dashboard.js`

## Características del Tema

- Scrollbar personalizado verde
- Animaciones suaves
- Efectos hover con glow verde
- Cards con gradientes oscuros
- Badges de género con colores específicos
- Carrusel funcional
- Responsive design
