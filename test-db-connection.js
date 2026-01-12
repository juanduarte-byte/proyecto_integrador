require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('🔍 Probando conexión a la base de datos...\n');
  console.log('Configuración:');
  console.log('  Host:', process.env.MYSQLHOST);
  console.log('  User:', process.env.MYSQLUSER);
  console.log('  Database:', process.env.MYSQLDATABASE);
  console.log('  Port:', process.env.MYSQLPORT);
  console.log('  Password:', process.env.MYSQLPASSWORD ? '***' + process.env.MYSQLPASSWORD.slice(-4) : 'NO DEFINIDA');
  console.log('\n');

  try {
    const connection = await mysql.createConnection({
      host: process.env.MYSQLHOST,
      user: process.env.MYSQLUSER,
      password: process.env.MYSQLPASSWORD,
      database: process.env.MYSQLDATABASE,
      port: process.env.MYSQLPORT,
      connectTimeout: 20000,
      ssl: { rejectUnauthorized: false }
    });

    console.log('✅ ¡Conexión exitosa!');
    
    const [rows] = await connection.query('SELECT 1 as test');
    console.log('✅ Query de prueba exitosa:', rows);
    
    await connection.end();
    console.log('✅ Conexión cerrada correctamente');
    
  } catch (error) {
    console.error('❌ Error al conectar:');
    console.error('   Código:', error.code);
    console.error('   Mensaje:', error.message);
    console.error('   Stack:', error.stack);
  }
}

testConnection();
