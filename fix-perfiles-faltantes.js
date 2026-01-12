require('dotenv').config();
const db = require('./src/config/db');

async function fixPerfilesFaltantes() {
  console.log('🔧 Corrigiendo perfiles faltantes...\n');

  try {
    // 1. Identificar usuarios sin perfil
    const [usuariosSinPerfil] = await db.execute(`
      SELECT u.id_usuario, u.nombre_completo, u.correo_electronico, u.es_admin
      FROM Usuarios u
      LEFT JOIN Perfiles p ON u.id_usuario = p.id_usuario
      WHERE p.id_perfil IS NULL AND u.estado_cuenta = 'activo'
    `);

    if (usuariosSinPerfil.length === 0) {
      console.log('✅ Todos los usuarios activos tienen perfil');
      process.exit(0);
    }

    console.log(`📊 Encontrados ${usuariosSinPerfil.length} usuarios sin perfil:\n`);
    usuariosSinPerfil.forEach(u => {
      console.log(`  - ${u.nombre_completo} (ID: ${u.id_usuario}) - ${u.es_admin ? 'Admin' : 'Regular'}`);
    });

    console.log('\n🔨 Creando perfiles...\n');

    let creados = 0;
    let errores = 0;

    for (const usuario of usuariosSinPerfil) {
      try {
        // Crear perfil
        const [resultPerfil] = await db.execute(
          `INSERT INTO Perfiles (id_usuario, descripcion_breve, experiencia, objetivos, visibilidad) 
           VALUES (?, ?, ?, ?, ?)`,
          [
            usuario.id_usuario,
            `Músico apasionado. Perfil creado automáticamente.`,
            'intermedio',
            'Colaborar en proyectos musicales',
            'publico'
          ]
        );

        console.log(`✅ Perfil creado para: ${usuario.nombre_completo} (ID: ${usuario.id_usuario})`);
        creados++;

        // Asignar instrumentos aleatorios (2-3)
        const [instrumentos] = await db.execute('SELECT id_instrumento FROM Instrumentos ORDER BY RAND() LIMIT 3');
        
        for (const inst of instrumentos) {
          try {
            await db.execute(
              'INSERT INTO Perfil_Instrumentos (id_perfil, id_instrumento) VALUES (?, ?)',
              [resultPerfil.insertId, inst.id_instrumento]
            );
          } catch (e) {
            // Ignorar duplicados
          }
        }

        // Asignar géneros aleatorios (3-4)
        const [generos] = await db.execute('SELECT id_genero FROM Generos ORDER BY RAND() LIMIT 4');
        
        for (const gen of generos) {
          try {
            await db.execute(
              'INSERT INTO Perfil_Generos (id_perfil, id_genero) VALUES (?, ?)',
              [resultPerfil.insertId, gen.id_genero]
            );
          } catch (e) {
            // Ignorar duplicados
          }
        }

      } catch (error) {
        console.error(`❌ Error al crear perfil para ${usuario.nombre_completo}:`, error.message);
        errores++;
      }
    }

    // Resumen
    console.log('\n' + '='.repeat(60));
    console.log('📊 RESUMEN');
    console.log('='.repeat(60));
    console.log(`✅ Perfiles creados: ${creados}`);
    console.log(`❌ Errores: ${errores}`);
    console.log(`📈 Total procesados: ${usuariosSinPerfil.length}`);

    // Verificación final
    console.log('\n🔍 Verificación final...');
    const [verificacion] = await db.execute(`
      SELECT COUNT(*) as sin_perfil
      FROM Usuarios u
      LEFT JOIN Perfiles p ON u.id_usuario = p.id_usuario
      WHERE p.id_perfil IS NULL AND u.estado_cuenta = 'activo'
    `);

    if (verificacion[0].sin_perfil === 0) {
      console.log('✅ Todos los usuarios activos ahora tienen perfil');
    } else {
      console.log(`⚠️  Aún quedan ${verificacion[0].sin_perfil} usuarios sin perfil`);
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
    console.error(error);
  } finally {
    process.exit(0);
  }
}

fixPerfilesFaltantes();
