require('dotenv').config();
const db = require('./src/config/db');

async function test() {
  console.log('Probando conexión...');
  
  try {
    const [result] = await db.query('SELECT COUNT(*) as count FROM Usuarios');
    console.log('Usuarios actuales:', result[0].count);
    
    console.log('\nProbando inserción...');
    const [insertResult] = await db.query(
      'INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo) VALUES (?, ?, ?)',
      ['test@test.com', 'hash123', 'Test User']
    );
    console.log('Usuario insertado con ID:', insertResult.insertId);
    
    // Eliminar el usuario de prueba
    await db.query('DELETE FROM Usuarios WHERE correo_electronico = ?', ['test@test.com']);
    console.log('Usuario de prueba eliminado');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await db.end();
  }
}

test();
