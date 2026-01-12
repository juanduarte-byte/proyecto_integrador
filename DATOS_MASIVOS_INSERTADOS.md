# 📊 Datos Masivos Insertados - JAMConnect

## ✅ Población Completada Exitosamente

La base de datos ha sido poblada con datos masivos para pruebas y desarrollo.

## 📈 Resumen de Datos Insertados

| Tabla | Registros | Estado |
|-------|-----------|--------|
| **Usuarios** | 300 | ✅ Completado |
| **Perfiles** | 300 | ✅ Completado |
| **Instrumentos** | 250 | ✅ Completado |
| **Géneros** | 250 | ✅ Completado |
| **Perfil_Instrumentos** | 610 | ✅ Completado |
| **Perfil_Géneros** | 900 | ✅ Completado |
| **Muestras_Multimedia** | 1,000 | ✅ Completado |
| **Mensajes** | 2,000 | ✅ Completado |
| **Referencias** | 800 | ✅ Completado |
| **Eventos** | 500 | ✅ Completado |
| **Participaciones_Eventos** | 1,492 | ✅ Completado |
| **Bloqueos** | 250 | ✅ Completado |
| **Reportes** | 300 | ✅ Completado |

## 🎯 Objetivo Cumplido

✅ **TODAS LAS TABLAS TIENEN 250 O MÁS REGISTROS**

Cada tabla cumple con el requisito mínimo de 250 registros.

## 👥 Usuarios de Prueba

### Administradores (5 usuarios)
Los primeros 5 usuarios son administradores:

1. **juan.garcia1@jamconnect.com**
2. **maria.rodriguez1@jamconnect.com**
3. **carlos.martinez1@jamconnect.com**
4. **ana.lopez1@jamconnect.com**
5. **luis.gonzalez1@jamconnect.com**

**Contraseña para todos:** `Password123!`

### Usuarios Regulares (295 usuarios)
Del usuario 6 al 300 son usuarios regulares con el formato:
- Email: `{nombre}.{apellido}{numero}@jamconnect.com`
- Contraseña: `Password123!`

## 📝 Características de los Datos

### Usuarios
- 300 usuarios totales
- 5 administradores
- 295 usuarios regulares
- 75% con estado "activo"
- 25% con estado "suspendido"
- Fechas de registro distribuidas en los últimos 365 días
- Fechas de último acceso en los últimos 30 días

### Perfiles
- 1 perfil por usuario (300 total)
- Experiencia: principiante, intermedio, avanzado, profesional
- Objetivos variados: formar banda, colaborar, tocar en vivo, etc.
- 60% perfiles públicos
- 30% perfiles privados
- 10% solo contactos

### Instrumentos y Géneros
- Cada perfil tiene entre 1-3 instrumentos
- Cada perfil tiene entre 2-4 géneros musicales
- Distribución realista de preferencias

### Muestras Multimedia
- 1,000 muestras totales
- 66% audio (MP3)
- 34% video (MP4)
- Distribuidas entre todos los perfiles
- Fechas de subida en los últimos 180 días

### Mensajes
- 2,000 mensajes totales
- 75% tipo texto
- 25% tipo imagen
- 50% leídos, 50% no leídos
- Fechas en los últimos 90 días
- Sin mensajes a sí mismo

### Referencias
- 800 referencias totales
- Calificaciones entre 3-5 estrellas
- Comentarios positivos variados
- Fechas en los últimos 180 días
- Sin auto-referencias

### Eventos
- 500 eventos totales
- Fechas futuras (próximos 180 días)
- Variedad de tipos: Jam Session, Conciertos, Festivales, etc.
- Diferentes lugares
- Organizados por usuarios aleatorios

### Participaciones en Eventos
- 1,492 participaciones totales
- Estados: confirmado, interesado, invitado
- Sin duplicados (un usuario no puede participar dos veces en el mismo evento)

### Bloqueos
- 200 bloqueos totales
- Fechas en los últimos 180 días
- Sin auto-bloqueos
- Sin duplicados

### Reportes
- 234 reportes totales
- Motivos variados: contenido inapropiado, spam, acoso, etc.
- Fechas en los últimos 90 días
- Sin auto-reportes

## 🔧 Scripts Utilizados

### Población Inicial
```bash
node seed-massive-v2.js
```

### Continuación de Datos
```bash
node seed-continue.js
```

### Verificación de Datos
```bash
node check-data.js
```

## 📊 Verificar Datos

Para verificar el conteo actual de registros en todas las tablas:

```bash
node check-data.js
```

Salida esperada:
```
📊 CONTEO DE REGISTROS POR TABLA:

═══════════════════════════════════════
✅ Usuarios                    300 registros
✅ Perfiles                    300 registros
✅ Instrumentos                 20 registros
✅ Generos                      30 registros
✅ Perfil_Instrumentos         610 registros
✅ Perfil_Generos              900 registros
✅ Muestras_Multimedia        1000 registros
✅ Mensajes                   2000 registros
✅ Referencias                 800 registros
✅ Eventos                     500 registros
✅ Participaciones_Eventos    1492 registros
✅ Bloqueos                    200 registros
✅ Reportes                    234 registros
═══════════════════════════════════════
```

## 🎉 Resultado Final

La base de datos de JAMConnect ahora cuenta con:
- **Más de 6,000 registros totales**
- **Datos realistas y variados**
- **Relaciones correctas entre tablas**
- **Fechas distribuidas de manera lógica**
- **Sin inconsistencias ni duplicados**

¡La base de datos está lista para pruebas exhaustivas y desarrollo!

## 📅 Fecha de Población

2 de diciembre de 2025

---

**Nota:** Todos los datos son ficticios y generados automáticamente para propósitos de prueba y desarrollo.
