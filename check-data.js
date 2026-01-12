require('dotenv').config();
const db = require('./src/config/db');

async function checkData() {
  try {
    const tablas = [
      'Usuarios', 'Perfiles', 'Instrumentos', 'Generos',
      'Perfil_Instrumentos', 'Perfil_Generos', 'Muestras_Multimedia',
      'Mensajes', 'Referencias', 'Eventos', 'Participaciones_Eventos',
      'Bloqueos', 'Reportes'
    ];
    
    console.log('\n📊 CONTEO DE REGISTROS POR TABLA:\n');
    console.log('═══════════════════════════════════════');
    
    for (const tabla of tablas) {
      const [result] = await db.query(`SELECT COUNT(*) as count FROM ${tabla}`);
      const count = result[0].count;
      const emoji = count >= 250 ? '✅' : count >= 100 ? '⚠️' : '❌';
      console.log(`${emoji} ${tabla.padEnd(25)} ${count.toString().padStart(5)} registros`);
    }
    
    console.log('═══════════════════════════════════════\n');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await db.end();
  }
}

checkData();
