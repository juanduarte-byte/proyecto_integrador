/**
 * Script para probar las credenciales de Mercado Pago
 */

require('dotenv').config();
const https = require('https');

async function testMercadoPagoCredentials() {
    console.log('\n🔍 Probando credenciales de Mercado Pago...\n');

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const publicKey = process.env.MERCADOPAGO_PUBLIC_KEY;

    // Verificar que las credenciales existen
    if (!accessToken || !publicKey) {
        console.error('❌ Error: Credenciales de Mercado Pago no configuradas en .env');
        console.log('');
        console.log('📝 Necesitas configurar:');
        console.log('   MERCADOPAGO_ACCESS_TOKEN=tu_access_token_de_prueba');
        console.log('   MERCADOPAGO_PUBLIC_KEY=tu_public_key_de_prueba');
        console.log('');
        console.log('🔗 Obtén tus credenciales en:');
        console.log('   https://www.mercadopago.com.mx/developers/panel/credentials');
        console.log('');
        return;
    }

    console.log(`📋 Access Token: ${accessToken.substring(0, 20)}...`);
    console.log(`📋 Public Key: ${publicKey.substring(0, 20)}...`);
    console.log('');

    try {
        // Probar el access token haciendo una petición a la API
        console.log('🔐 Validando Access Token...');
        
        const options = {
            hostname: 'api.mercadopago.com',
            port: 443,
            path: '/v1/payment_methods',
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        };

        const req = https.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    if (res.statusCode === 200) {
                        const response = JSON.parse(data);
                        
                        console.log('✅ ¡Access Token válido!');
                        console.log(`✅ Métodos de pago disponibles: ${response.length}`);
                        console.log('');
                        
                        // Mostrar algunos métodos de pago
                        console.log('💳 Algunos métodos de pago disponibles:');
                        response.slice(0, 5).forEach(method => {
                            console.log(`   - ${method.name} (${method.id})`);
                        });
                        console.log('');
                        
                        console.log('🎉 ¡Mercado Pago está configurado correctamente!');
                        console.log('');
                        console.log('📝 Próximos pasos:');
                        console.log('  1. Iniciar el servidor: npm start');
                        console.log('  2. Abrir: http://localhost:3000/payments.html');
                        console.log('  3. Probar un pago con Mercado Pago');
                        console.log('');
                        console.log('🧪 Tarjetas de prueba:');
                        console.log('   Visa: 4509 9535 6623 3704');
                        console.log('   Mastercard: 5031 7557 3453 0604');
                        console.log('   CVV: 123');
                        console.log('   Vencimiento: Cualquier fecha futura');
                        console.log('');
                    } else if (res.statusCode === 401) {
                        console.error('❌ Error: Access Token inválido o expirado');
                        console.log('');
                        console.log('💡 Verifica que:');
                        console.log('  - Estés usando el Access Token de TEST (no de producción)');
                        console.log('  - El token esté completo (sin espacios)');
                        console.log('  - El token no haya expirado');
                        console.log('');
                    } else {
                        console.error(`❌ Error: Status ${res.statusCode}`);
                        console.error(data);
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

        req.end();
        
    } catch (error) {
        console.error('❌ Error inesperado:', error.message);
        console.log('');
    }
}

testMercadoPagoCredentials();
