require('dotenv').config();
const fs = require('fs');
const db = require('./src/config/db');

async function runMigration(migrationFile) {
  try {
    console.log(`\n🔄 Ejecutando migración: ${migrationFile}`);
    
    // Leer archivo SQL
    const sql = fs.readFileSync(migrationFile, 'utf8');
    
    // Limpiar comentarios y dividir por punto y coma
    const statements = sql
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    console.log(`📝 Encontrados ${statements.length} statements\n`);
    
    // Ejecutar cada statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      console.log(`Ejecutando statement ${i + 1}/${statements.length}...`);
      
      try {
        if (statement.toLowerCase().includes('select')) {
          const [rows] = await db.query(statement);
          console.log('✅ Resultado:', rows[0]);
        } else {
          await db.query(statement);
          console.log('✅ Statement ejecutado exitosamente');
        }
      } catch (stmtError) {
        console.error(`❌ Error en statement ${i + 1}:`, stmtError.message);
        console.error('Statement:', statement.substring(0, 100) + '...');
        throw stmtError;
      }
    }
    
    console.log(`\n✅ Migración ${migrationFile} completada exitosamente\n`);
  } catch (error) {
    console.error(`❌ Error en migración ${migrationFile}:`, error.message);
    throw error;
  }
}

async function main() {
  try {
    // Ejecutar migración 006
    await runMigration('./migrations/006_update_mensajes.sql');
    
    console.log('🎉 Todas las migraciones completadas exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al ejecutar migraciones:', error);
    process.exit(1);
  }
}

main();
