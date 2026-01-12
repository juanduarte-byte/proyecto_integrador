/**
 * Script de Verificación de Integración de Pagos
 * Verifica que todos los archivos y configuraciones estén en su lugar
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando Integración de Pagos...\n');

const archivosRequeridos = [
    // Backend
    { path: 'src/services/PayPalService.js', tipo: 'Backend Service' },
    { path: 'src/services/MercadoPagoService.js', tipo: 'Backend Service' },
    { path: 'src/controllers/pagoController.js', tipo: 'Backend Controller' },
    { path: 'src/controllers/webhookController.js', tipo: 'Backend Controller' },
    { path: 'src/routes/pagos.js', tipo: 'Backend Routes' },
    { path: 'src/routes/webhooks.js', tipo: 'Backend Routes' },
    { path: 'src/models/Pago.js', tipo: 'Backend Model' },
    
    // Frontend
    { path: 'src/public/payments.html', tipo: 'Frontend HTML' },
    { path: 'src/public/payment-success.html', tipo: 'Frontend HTML' },
    { path: 'src/public/payment-error.html', tipo: 'Frontend HTML' },
    { path: 'src/public/css/payments.css', tipo: 'Frontend CSS' },
    { path: 'src/public/js/payments.js', tipo: 'Frontend JS' },
    
    // Configuración
    { path: '.env.example', tipo: 'Configuration' },
    { path: 'src/routes/index.js', tipo: 'Backend Routes' }
];

let archivosEncontrados = 0;
let archivosFaltantes = 0;

console.log('📁 Verificando archivos...\n');

archivosRequeridos.forEach(archivo => {
    const rutaCompleta = path.join(__dirname, archivo.path);
    const existe = fs.existsSync(rutaCompleta);
    
    if (existe) {
        const stats = fs.statSync(rutaCompleta);
        const tamano = (stats.size / 1024).toFixed(2);
        console.log(`✅ [${archivo.tipo}] ${archivo.path} (${tamano} KB)`);
        archivosEncontrados++;
    } else {
        console.log(`❌ [${archivo.tipo}] ${archivo.path} - FALTANTE`);
        archivosFaltantes++;
    }
});

console.log('\n' + '='.repeat(60));
console.log(`\n📊 Resumen:`);
console.log(`   ✅ Archivos encontrados: ${archivosEncontrados}`);
console.log(`   ❌ Archivos faltantes: ${archivosFaltantes}`);
console.log(`   📦 Total esperado: ${archivosRequeridos.length}`);

// Verificar variables de entorno
console.log('\n🔐 Verificando configuración de variables de entorno...\n');

const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, '.env.example');

if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    
    const variablesRequeridas = [
        'PAYPAL_CLIENT_ID',
        'PAYPAL_CLIENT_SECRET',
        'PAYPAL_MODE',
        'MERCADOPAGO_ACCESS_TOKEN',
        'MERCADOPAGO_PUBLIC_KEY',
        'PAYMENT_SUCCESS_URL',
        'PAYMENT_ERROR_URL'
    ];
    
    let variablesConfiguradas = 0;
    let variablesFaltantes = 0;
    
    variablesRequeridas.forEach(variable => {
        if (envContent.includes(variable)) {
            const valor = envContent.match(new RegExp(`${variable}=(.+)`));
            if (valor && valor[1] && valor[1].trim() !== '' && !valor[1].includes('tu_')) {
                console.log(`✅ ${variable} - Configurada`);
                variablesConfiguradas++;
            } else {
                console.log(`⚠️  ${variable} - Presente pero sin valor`);
                variablesFaltantes++;
            }
        } else {
            console.log(`❌ ${variable} - Faltante`);
            variablesFaltantes++;
        }
    });
    
    console.log('\n' + '='.repeat(60));
    console.log(`\n📊 Variables de Entorno:`);
    console.log(`   ✅ Configuradas: ${variablesConfiguradas}`);
    console.log(`   ⚠️  Faltantes o sin valor: ${variablesFaltantes}`);
    console.log(`   📦 Total requeridas: ${variablesRequeridas.length}`);
} else {
    console.log('❌ Archivo .env no encontrado');
    console.log('💡 Copia .env.example a .env y configura las variables');
}

// Verificar integración en routes/index.js
console.log('\n🔗 Verificando integración de rutas...\n');

const indexRoutesPath = path.join(__dirname, 'src/routes/index.js');
if (fs.existsSync(indexRoutesPath)) {
    const indexContent = fs.readFileSync(indexRoutesPath, 'utf8');
    
    const rutasEsperadas = [
        { ruta: '/api/pagos', archivo: 'pagos' },
        { ruta: '/api/webhooks', archivo: 'webhooks' }
    ];
    
    rutasEsperadas.forEach(({ ruta, archivo }) => {
        if (indexContent.includes(ruta) && indexContent.includes(archivo)) {
            console.log(`✅ Ruta ${ruta} integrada correctamente`);
        } else {
            console.log(`❌ Ruta ${ruta} no encontrada en index.js`);
        }
    });
} else {
    console.log('❌ Archivo src/routes/index.js no encontrado');
}

// Resultado final
console.log('\n' + '='.repeat(60));
console.log('\n🎯 RESULTADO FINAL:\n');

if (archivosFaltantes === 0) {
    console.log('✅ ¡Todos los archivos están en su lugar!');
    console.log('✅ La integración de pagos está completa.');
    console.log('\n📝 Próximos pasos:');
    console.log('   1. Configurar variables de entorno en .env');
    console.log('   2. Obtener credenciales de PayPal y Mercado Pago');
    console.log('   3. Configurar webhooks en las plataformas');
    console.log('   4. Probar con credenciales de sandbox');
    console.log('   5. Desplegar a producción');
} else {
    console.log(`❌ Faltan ${archivosFaltantes} archivos`);
    console.log('⚠️  Por favor, completa la instalación antes de continuar');
}

console.log('\n' + '='.repeat(60));
console.log('\n📚 Documentación: INTEGRACION_PAGOS_COMPLETA.md');
console.log('📚 Guía de uso: GUIA_INTEGRACION_PAGOS.md\n');
