require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./src/config/db');

async function createAdmin() {
  try {
    console.log('🔧 Creando usuario administrador...\n');
    
    const email = 'admin@jamconnect.com';
    const password = 'AdminPass123!';
    const fullName = 'Administrador Principal';
    
    // Verificar si ya existe
    const [existing] = await db.query('SELECT * FROM Usuarios WHERE correo_electronico = ?', [email]);
    
    if (existing.length > 0) {
      console.log('⚠️  El usuario admin ya existe');
      console.log('   Actualizando contraseña y permisos...\n');
      
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query(
        'UPDATE Usuarios SET contraseña = ?, es_admin = TRUE WHERE correo_electronico = ?',
        [hashedPassword, email]
      );
    } else {
      console.log('➕ Creando nuevo usuario admin...\n');
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const [result] = await db.query(
        'INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin) VALUES (?, ?, ?, TRUE)',
        [email, hashedPassword, fullName]
      );
      
      console.log(`✅ Usuario admin creado con ID: ${result.insertId}`);
      
      // Crear configuración
      await db.query('INSERT INTO Configuraciones (id_usuario) VALUES (?)', [result.insertId]);
      console.log('✅ Configuración creada');
    }
    
    console.log('\n📋 Credenciales del administrador:');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log('\n✅ Administrador listo para usar');
    
    await db.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createAdmin();
