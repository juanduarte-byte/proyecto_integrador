/**
 * Script Simple para Crear Solo los 3 Administradores
 * Más robusto y fácil de ejecutar
 */

const bcrypt = require('bcrypt');
const db = require('./src/config/db');

const ADMINS = [
  {
    email: 'yenglee2006@gmail.com',
    name: 'Yeng Lee',
    password: 'Admin2024!Yeng'
  },
  {
    email: 'joelantoniopool@gmail.com',
    name: 'Joel Antonio Pool',
    password: 'Admin2024!Joel'
  },
  {
    email: 'juanduarte2317@gmail.com',
    name: 'Juan Duarte',
    password: 'Admin2024!Juan'
  }
];

async function seedAdmins() {
  console.log('\n🔐 Creando Administradores de JAMConnect');
  console.log('==========================================\n');
  
  try {
    // Verificar conexión
    await db.query('SELECT 1');
    console.log('✅ Conexión a base de datos establecida\n');
    
    for (const admin of ADMINS) {
      try {
        // Hash de la contraseña
        const hashedPassword = await bcrypt.hash(admin.password, 10);
        
        // Insertar admin
        const [result] = await db.execute(
          `INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin, fecha_registro, estado_cuenta)
           VALUES (?, ?, ?, TRUE, NOW(), 'activo')`,
          [admin.email, hashedPassword, admin.name]
        );
        
        console.log(`✅ Admin creado exitosamente:`);
        console.log(`   ID: ${result.insertId}`);
        console.log(`   Email: ${admin.email}`);
        console.log(`   Nombre: ${admin.name}`);
        console.log(`   Contraseña: ${admin.password}`);
        console.log('');
        
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`⚠️  Admin ya existe: ${admin.email}`);
          console.log(`   Puedes usar la contraseña: ${admin.password}`);
          console.log('');
        } else {
          console.error(`❌ Error creando admin ${admin.email}:`);
          console.error(`   ${error.message}`);
          console.log('');
        }
      }
    }
    
    console.log('==========================================');
    console.log('✅ Proceso completado\n');
    console.log('📋 Resumen de Credenciales:\n');
    
    ADMINS.forEach((admin, index) => {
      console.log(`${index + 1}. ${admin.name}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Password: ${admin.password}\n`);
    });
    
    console.log('🌐 Puedes iniciar sesión en:');
    console.log('   http://localhost:3000/login.html\n');
    
  } catch (error) {
    console.error('\n❌ Error de conexión a la base de datos:');
    console.error(`   ${error.message}`);
    console.log('\n💡 Verifica:');
    console.log('   1. Que MySQL esté corriendo');
    console.log('   2. Las credenciales en el archivo .env');
    console.log('   3. Que la tabla Usuarios exista\n');
  } finally {
    await db.end();
    process.exit();
  }
}

// Ejecutar
seedAdmins();
