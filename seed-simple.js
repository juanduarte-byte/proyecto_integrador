require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./src/config/db');

async function seed() {
  console.log('Iniciando...');
  
  try {
    console.log('Conectando...');
    await db.query('SELECT 1');
    console.log('Conectado!');
    
    console.log('Generando password...');
    const password = await bcrypt.hash('Password123!', 10);
    console.log('Password generado!');
    
    console.log('Insertando 10 usuarios...');
    for (let i = 1; i <= 10; i++) {
      await db.query(
        'INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin) VALUES (?, ?, ?, ?)',
        [`user${i}@test.com`, password, `Usuario ${i}`, false]
      );
      console.log(`Usuario ${i} insertado`);
    }
    
    console.log('Completado!');
    
  } catch (error) {
    console.error('ERROR:', error.message);
  } finally {
    await db.end();
  }
}

seed();
