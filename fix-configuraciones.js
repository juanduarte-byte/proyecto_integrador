require('dotenv').config();
const db = require('./src/config/db');

async function fixConfiguraciones() {
  try {
    console.log('🔧 Agregando configuraciones faltantes...\n');

    // 1. Obtener todos los usuarios sin configuración
    const [usuariosSinConfig] = await db.execute(`
      SELECT u.id_usuario, u.nombre_completo, u.correo_electronico
      FROM Usuarios u
      LEFT JOIN Configuraciones c ON u.id_usuario = c.id_usuario
      WHERE c.id_configuracion IS NULL
        AND u.estado_cuenta = 'activo'
    `);

    if (usuariosSinConfig.length === 0) {
      console.log('✅ Todos los usuarios ya tienen configuración');
      process.exit(0);
    }

    console.log(`📊 Encontrados ${usuariosSinConfig.length} usuarios sin configuración\n`);

    // 2. Crear configuraciones para cada usuario
    let creadas = 0;
    let errores = 0;

    for (const usuario of usuariosSinConfig) {
      try {
        await db.execute(
          `INSERT INTO Configuraciones (id_usuario) VALUES (?)`,
          [usuario.id_usuario]
        );
        console.log(`✅ Configuración creada para: ${usuario.nombre_completo} (ID: ${usuario.id_usuario})`);
        creadas++;
      } catch (error) {
        console.error(`❌ Error al crear configuración para ${usuario.nombre_completo}:`, error.message);
        errores++;
      }
    }

    // 3. Resumen
    console.log('\n' + '='.repeat(60));
    console.log('📊 RESUMEN');
    console.log('='.repeat(60));
    console.log(`✅ Configuraciones creadas: ${creadas}`);
    console.log(`❌ Errores: ${errores}`);
    console.log(`📈 Total procesados: ${usuariosSinConfig.length}`);

    // 4. Verificación final
    console.log('\n🔍 Verificación final...');
    const [verificacion] = await db.execute(`
      SELECT COUNT(*) as sin_config
      FROM Usuarios u
      LEFT JOIN Configuraciones c ON u.id_usuario = c.id_usuario
      WHERE c.id_configuracion IS NULL
        AND u.estado_cuenta = 'activo'
    `);

    if (verificacion[0].sin_config === 0) {
      console.log('✅ Todos los usuarios activos ahora tienen configuración');
    } else {
      console.log(`⚠️  Aún quedan ${verificacion[0].sin_config} usuarios sin configuración`);
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
    console.error(error);
  } finally {
    process.exit(0);
  }
}

fixConfiguraciones();
