/**
 * Script para probar las credenciales de PayPal
 */

require('dotenv').config();
const https = require('https');

async function testPayPalCredentials() {
    console.log('\n🔍 Probando credenciales de PayPal...\n');

    const clientId = process.env.PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
    const mode = process.env.PAYPAL_MODE;

    // Verificar que las credenciales existen
    if (!clientId || !clientSecret) {
        console.error('❌ Error: Credenciales de PayPal no configuradas en .env');
        return;
    }

    console.log(`📋 Client ID: ${clientId.substring(0, 20)}...`);
    console.log(`📋 Mode: ${mode}`);
    console.log('');

    // URL base según el modo
    const baseURL = mode === 'sandbox' 
        ? 'https://api-m.sandbox.paypal.com'
        : 'https://api-m.paypal.com';

    try {
        // Obtener token de acceso
        console.log('🔐 Obteniendo token de acceso...');
        
        const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
        const postData = 'grant_type=client_credentials';
        
        const options = {
            hostname: mode === 'sandbox' ? 'api-m.sandbox.paypal.com' : 'api-m.paypal.com',
            port: 443,
            path: '/v1/oauth2/token',
            method: 'POST',
            headers: {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/x-www-form-urlencoded',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const req = https.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const response = JSON.parse(data);
                    
                    if (response.access_token) {
                        console.log('✅ ¡Credenciales válidas!');
                        console.log(`✅ Token obtenido: ${response.access_token.substring(0, 30)}...`);
                        console.log(`✅ Expira en: ${response.expires_in} segundos`);
                        console.log('');
                        console.log('🎉 ¡PayPal está configurado correctamente!');
                        console.log('');
                        console.log('📝 Próximos pasos:');
                        console.log('  1. Iniciar el servidor: npm start');
                        console.log('  2. Abrir: http://localhost:3000/payments.html');
                        console.log('  3. Probar un pago de prueba');
                        console.log('');
                    } else if (response.error) {
                        console.error('❌ Error al validar credenciales:');
                        console.error(`   Error: ${response.error}`);
                        console.error(`   Descripción: ${response.error_description}`);
                        console.log('');
                        console.log('💡 Verifica que:');
                        console.log('  - Las credenciales sean correctas');
                        console.log('  - No haya espacios extra en .env');
                        console.log('  - El modo sea "sandbox" o "live"');
                        console.log('');
                    }
                } catch (e) {
                    console.error('❌ Error al parsear respuesta:', e.message);
                }
            });
        });

        req.on('error', (error) => {
            console.error('❌ Error de conexión:', error.message);
            console.log('');
            console.log('💡 Verifica tu conexión a internet');
            console.log('');
        });

        req.write(postData);
        req.end();
        
    } catch (error) {
        console.error('❌ Error inesperado:', error.message);
        console.log('');
    }
}

testPayPalCredentials();
