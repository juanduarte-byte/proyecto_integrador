# 🔵 Guía Rápida - Configuración de Mercado Pago

## 📝 Paso 1: Crear Cuenta (si no tienes)

1. Ve a: https://www.mercadopago.com.mx/
2. Crea una cuenta o inicia sesión

---

## 🔧 Paso 2: Acceder al Panel de Desarrolladores

1. Ve a: https://www.mercadopago.com.mx/developers
2. Inicia sesión con tu cuenta
3. Acepta los términos y condiciones si es la primera vez

---

## 🎯 Paso 3: Crear una Aplicación

1. En el panel, ve a **"Tus integraciones"** o **"Your integrations"**
2. Haz clic en **"Crear aplicación"** o **"Create application"**
3. Completa los datos:
   - **Nombre:** JAMConnect
   - **Descripción:** Sistema de pagos para plataforma de músicos
   - **Tipo:** Marketplace o E-commerce
4. Haz clic en **"Crear aplicación"**

---

## 🔑 Paso 4: Obtener Credenciales de Prueba

1. Una vez creada la aplicación, ve a **"Credenciales"** o **"Credentials"**
2. Selecciona la pestaña **"Credenciales de prueba"** o **"Test credentials"**
3. Verás dos credenciales importantes:

### Access Token (TEST)
```
TEST-1234567890123456-123456-abcdef1234567890abcdef1234567890-123456789
```
- Es un token largo que empieza con `TEST-`
- Cópialo completo

### Public Key (TEST)
```
TEST-abcdef12-3456-7890-abcd-ef1234567890
```
- Es más corto que el Access Token
- También empieza con `TEST-`
- Cópialo completo

---

## 📝 Paso 5: Configurar en el Proyecto

1. Abre el archivo `.env` en tu proyecto
2. Pega las credenciales:

```env
# Mercado Pago Configuration
MERCADOPAGO_ACCESS_TOKEN=TEST-tu_access_token_completo_aqui
MERCADOPAGO_PUBLIC_KEY=TEST-tu_public_key_completo_aqui
```

3. Guarda el archivo

---

## 🧪 Paso 6: Probar las Credenciales

Ejecuta el script de prueba:

```bash
node test-mercadopago-credentials.js
```

**Resultado esperado:**
```
✅ ¡Access Token válido!
✅ Métodos de pago disponibles: 15
🎉 ¡Mercado Pago está configurado correctamente!
```

---

## 💳 Tarjetas de Prueba

### Visa (Aprobada)
```
Número: 4509 9535 6623 3704
CVV: 123
Vencimiento: 11/25 (cualquier fecha futura)
Nombre: APRO
```

### Mastercard (Aprobada)
```
Número: 5031 7557 3453 0604
CVV: 123
Vencimiento: 11/25
Nombre: APRO
```

### Visa (Rechazada)
```
Número: 4509 9535 6623 3704
CVV: 123
Vencimiento: 11/25
Nombre: OCHO (para simular rechazo)
```

---

## 🔍 Verificación Visual

### Cómo se ven las credenciales correctas:

**Access Token:**
- ✅ Empieza con `TEST-`
- ✅ Es muy largo (~100 caracteres)
- ✅ Contiene números y letras
- ✅ Tiene guiones

**Public Key:**
- ✅ Empieza con `TEST-`
- ✅ Es más corto (~40 caracteres)
- ✅ Formato: TEST-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

---

## ⚠️ Errores Comunes

### Error: "invalid_token"
**Causa:** Access Token incorrecto

**Solución:**
1. Verifica que copiaste el token completo
2. Asegúrate de usar el de TEST (no producción)
3. Verifica que no haya espacios extra

### Error: "Credenciales no configuradas"
**Causa:** Variables de entorno vacías

**Solución:**
1. Verifica que el archivo `.env` tenga las credenciales
2. Reinicia el servidor después de actualizar `.env`

### Error: "401 Unauthorized"
**Causa:** Token expirado o inválido

**Solución:**
1. Regenera las credenciales en el panel de Mercado Pago
2. Actualiza el archivo `.env`

---

## 🔗 Enlaces Útiles

- **Panel de Desarrolladores:** https://www.mercadopago.com.mx/developers
- **Credenciales:** https://www.mercadopago.com.mx/developers/panel/credentials
- **Documentación:** https://www.mercadopago.com.mx/developers/es/docs
- **Tarjetas de Prueba:** https://www.mercadopago.com.mx/developers/es/docs/checkout-api/testing

---

## 📊 Checklist

- [ ] Cuenta de Mercado Pago creada
- [ ] Aplicación "JAMConnect" creada
- [ ] Access Token (TEST) copiado
- [ ] Public Key (TEST) copiado
- [ ] Credenciales pegadas en `.env`
- [ ] Script de prueba ejecutado exitosamente
- [ ] Tarjetas de prueba guardadas

---

## 🎯 Próximos Pasos

Una vez que tengas las credenciales configuradas:

1. ✅ Ejecutar: `node test-mercadopago-credentials.js`
2. ✅ Iniciar servidor: `npm start`
3. ✅ Abrir: http://localhost:3000/payments.html
4. ✅ Probar pago con Mercado Pago
5. ✅ Usar tarjetas de prueba

---

## 💡 Nota Importante

**Credenciales de TEST vs Producción:**

- **TEST:** Para desarrollo y pruebas (no procesa dinero real)
- **Producción:** Para uso real (procesa dinero real)

**Siempre usa credenciales de TEST durante el desarrollo.**

---

**Última actualización:** Diciembre 1, 2025
**Versión:** 1.0.0
