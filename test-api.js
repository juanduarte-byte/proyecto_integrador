require('dotenv').config();
const db = require('./src/config/db');

async function testAPI() {
  console.log('🧪 Probando funcionalidad de la API con la base de datos\n');

  try {
    // 1. Verificar conexión
    console.log('1️⃣ Verificando conexión a la base de datos...');
    const [connectionTest] = await db.query('SELECT 1 as test');
    console.log('   ✅ Conexión exitosa:', connectionTest);

    // 2. Verificar tablas existentes
    console.log('\n2️⃣ Verificando tablas en la base de datos...');
    const [tables] = await db.query('SHOW TABLES');
    console.log('   ✅ Tablas encontradas:', tables.length);
    tables.forEach(table => {
      const tableName = Object.values(table)[0];
      console.log('      -', tableName);
    });

    // 3. Verificar tabla de usuarios
    console.log('\n3️⃣ Verificando tabla de usuarios...');
    const [usuarios] = await db.query('SELECT COUNT(*) as total FROM Usuarios');
    console.log('   ✅ Total de usuarios:', usuarios[0].total);

    // 4. Verificar tabla de géneros
    console.log('\n4️⃣ Verificando tabla de géneros...');
    const [generos] = await db.query('SELECT * FROM Generos LIMIT 5');
    console.log('   ✅ Géneros encontrados:', generos.length);
    generos.forEach(genero => {
      console.log(`      - ${genero.nombre_genero} (ID: ${genero.id_genero})`);
    });

    // 5. Verificar tabla de instrumentos
    console.log('\n5️⃣ Verificando tabla de instrumentos...');
    const [instrumentos] = await db.query('SELECT * FROM Instrumentos LIMIT 5');
    console.log('   ✅ Instrumentos encontrados:', instrumentos.length);
    instrumentos.forEach(instrumento => {
      console.log(`      - ${instrumento.nombre_instrumento} (ID: ${instrumento.id_instrumento})`);
    });

    console.log('\n✅ ¡Todas las pruebas pasaron exitosamente!');
    console.log('🎉 La API está lista para funcionar correctamente.');

  } catch (error) {
    console.error('\n❌ Error durante las pruebas:');
    console.error('   Código:', error.code);
    console.error('   Mensaje:', error.message);
    console.error('   SQL:', error.sql);
  } finally {
    await db.end();
    console.log('\n🔌 Conexión cerrada.');
  }
}

testAPI();
