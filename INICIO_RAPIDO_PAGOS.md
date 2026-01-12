# 🚀 Inicio Rápido - Sistema de Pagos

## ⚡ Configuración en 5 Minutos

---

## 1️⃣ Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar .env y agregar tus credenciales
```

### Variables Requeridas

```env
# PayPal (Sandbox para pruebas)
PAYPAL_CLIENT_ID=tu_client_id_aqui
PAYPAL_CLIENT_SECRET=tu_client_secret_aqui
PAYPAL_MODE=sandbox

# Mercado Pago (Test para pruebas)
MERCADOPAGO_ACCESS_TOKEN=tu_access_token_aqui
MERCADOPAGO_PUBLIC_KEY=tu_public_key_aqui

# URLs de Callback
PAYMENT_SUCCESS_URL=http://localhost:3000/payment-success.html
PAYMENT_ERROR_URL=http://localhost:3000/payment-error.html
PAYMENT_PENDING_URL=http://localhost:3000/payment-pending.html
```

---

## 2️⃣ Obtener Credenciales de Prueba

### PayPal Sandbox

1. Ir a https://developer.paypal.com/
2. Iniciar sesión
3. Dashboard → My Apps & Credentials
4. Sandbox → Create App
5. Copiar Client ID y Secret

### Mercado Pago Test

1. Ir a https://www.mercadopago.com.mx/developers
2. Iniciar sesión
3. Tus integraciones → Crear aplicación
4. Credenciales de prueba
5. Copiar Access Token y Public Key

---

## 3️⃣ Iniciar el Servidor

```bash
# Instalar dependencias (si no están instaladas)
npm install

# Iniciar servidor
npm start
```

Deberías ver:

```
🚀 Server is running on port 3000
📱 Landing page: http://localhost:3000/
💳 Pagos: http://localhost:3000/payments.html
```

---

## 4️⃣ Probar el Sistema

### Opción A: Navegador

1. Abrir http://localhost:3000/payments.html
2. Ingresar monto: `100.00`
3. Descripción: `Prueba de pago`
4. Seleccionar método de pago
5. Completar información
6. Clic en "Procesar Pago"

### Opción B: API Directa

```bash
# Obtener token de autenticación primero
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "correo_electronico": "yenglee2006@gmail.com",
    "contraseña": "Admin2024!Yeng"
  }'

# Crear pago (reemplazar TOKEN con el token obtenido)
curl -X POST http://localhost:3000/api/pagos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "monto": 100.00,
    "metodoPago": "paypal",
    "descripcion": "Prueba de pago",
    "moneda": "MXN"
  }'
```

---

## 5️⃣ Verificar en Base de Datos

```sql
-- Ver últimos pagos
SELECT 
  id_pago,
  id_usuario,
  monto,
  moneda,
  metodo_pago,
  estado_pago,
  fecha_pago
FROM pagos
ORDER BY fecha_pago DESC
LIMIT 10;
```

---

## 🧪 Tarjetas de Prueba

### PayPal Sandbox

```
Visa
Número: 4032039974960680
CVV: Cualquiera
Vencimiento: Cualquier fecha futura

Mastercard
Número: 5425233430109903
CVV: Cualquiera
Vencimiento: Cualquier fecha futura
```

### Mercado Pago Test

```
Visa
Número: 4509 9535 6623 3704
CVV: 123
Vencimiento: 11/25

Mastercard
Número: 5031 7557 3453 0604
CVV: 123
Vencimiento: 11/25
```

---

## 📊 Verificar que Todo Funciona

### Ejecutar Script de Verificación

```bash
node verificar-integracion-pagos.js
```

Deberías ver:

```
✅ Archivos encontrados: 14
✅ ¡Todos los archivos están en su lugar!
✅ La integración de pagos está completa.
```

### Ejecutar Tests

```bash
npm test
```

Deberías ver:

```
✅ Property 16: Payment method validation
✅ Property 17: Successful payment registration
✅ Property 18: Failed payment registration
✅ Property 19: External transaction ID storage

Tests: 4 passed, 4 total
```

---

## 🎯 Flujos de Prueba Recomendados

### Flujo 1: Pago Exitoso con PayPal

1. Ir a `/payments.html`
2. Monto: `50.00`
3. Descripción: `Suscripción mensual`
4. Método: PayPal
5. Procesar pago
6. Aprobar en PayPal sandbox
7. Verificar redirección a página de éxito

### Flujo 2: Pago con Tarjeta

1. Ir a `/payments.html`
2. Monto: `100.00`
3. Descripción: `Compra de créditos`
4. Método: Tarjeta
5. Número: `4509 9535 6623 3704`
6. Nombre: `Juan Pérez`
7. Vencimiento: `12/25`
8. CVV: `123`
9. Procesar pago
10. Verificar resultado

### Flujo 3: Validación de Errores

1. Ir a `/payments.html`
2. Intentar procesar sin monto
3. Verificar mensaje de error
4. Ingresar monto negativo
5. Verificar validación
6. Ingresar tarjeta inválida
7. Verificar mensaje de error

---

## 🔧 Troubleshooting Rápido

### Error: "No estás autenticado"

**Solución:**
```javascript
// Verificar que tienes token en localStorage
console.log(localStorage.getItem('token'));

// Si no hay token, iniciar sesión primero
window.location.href = '/login.html';
```

### Error: "Error de conexión"

**Solución:**
```bash
# Verificar que el servidor está corriendo
curl http://localhost:3000/api/health

# Verificar variables de entorno
cat .env | grep PAYPAL
cat .env | grep MERCADOPAGO
```

### Error: "Credenciales inválidas"

**Solución:**
1. Verificar que las credenciales son de sandbox/test
2. Verificar que no tienen espacios extra
3. Regenerar credenciales en el dashboard

### Pago se queda en "pendiente"

**Solución:**
1. Verificar webhooks configurados
2. Verificar logs del servidor
3. Actualizar estado manualmente:

```sql
UPDATE pagos 
SET estado_pago = 'completado' 
WHERE id_pago = 1;
```

---

## 📚 Documentación Completa

- **Guía Completa:** `INTEGRACION_PAGOS_COMPLETA.md`
- **Resumen:** `RESUMEN_SEED_Y_PAGOS.md`
- **Finalización:** `INTEGRACION_PAGOS_FINALIZADA.md`

---

## 🎯 Checklist de Inicio

- [ ] Variables de entorno configuradas
- [ ] Credenciales de sandbox obtenidas
- [ ] Servidor iniciado
- [ ] Página de pagos accesible
- [ ] Pago de prueba exitoso
- [ ] Tests pasando
- [ ] Base de datos actualizada

---

## 🚀 Siguiente Paso: Producción

Cuando estés listo para producción:

1. Obtener credenciales de producción
2. Cambiar `PAYPAL_MODE=live`
3. Actualizar URLs de callback
4. Configurar webhooks en producción
5. Configurar SSL/HTTPS
6. Probar con transacciones reales pequeñas

---

## 📞 Soporte

**¿Problemas?**

1. Revisar logs del servidor
2. Revisar consola del navegador
3. Ejecutar `verificar-integracion-pagos.js`
4. Revisar documentación completa
5. Contactar al equipo

---

## ✅ ¡Listo!

Si completaste todos los pasos, tu sistema de pagos está funcionando.

**Prueba crear tu primer pago real:**

http://localhost:3000/payments.html

---

**Tiempo estimado:** 5-10 minutos  
**Dificultad:** Fácil  
**Última actualización:** Diciembre 1, 2025
