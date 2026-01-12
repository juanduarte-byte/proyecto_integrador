/**
 * Script para crear los 3 administradores principales
 */

require('dotenv').config();
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

const ADMINS = [
    {
        email: 'yenglee2006@gmail.com',
        nombre: 'Yeng Lee',
        password: 'Admin2024!Yeng'
    },
    {
        email: 'joelantoniopool@gmail.com',
        nombre: 'Joel Antonio Pool',
        password: 'Admin2024!Joel'
    },
    {
        email: 'juanduarte2317@gmail.com',
        nombre: 'Juan Duarte',
        password: 'Admin2024!Juan'
    }
];

async function createAdmins() {
    let connection;
    
    try {
        console.log('\n🔐 Creando Administradores...\n');
        
        // Conectar a la base de datos
        connection = await mysql.createConnection({
            host: process.env.MYSQLHOST,
            user: process.env.MYSQLUSER,
            password: process.env.MYSQLPASSWORD,
            database: process.env.MYSQLDATABASE,
            port: process.env.MYSQLPORT
        });

        console.log('✅ Conectado a la base de datos\n');

        for (const admin of ADMINS) {
            try {
                // Verificar si el usuario ya existe
                const [existing] = await connection.execute(
                    'SELECT id_usuario FROM Usuarios WHERE correo_electronico = ?',
                    [admin.email]
                );

                if (existing.length > 0) {
                    console.log(`⚠️  ${admin.email} ya existe, actualizando contraseña...`);
                    
                    // Actualizar contraseña
                    const hashedPassword = await bcrypt.hash(admin.password, 10);
                    await connection.execute(
                        'UPDATE Usuarios SET contraseña = ?, es_admin = TRUE WHERE correo_electronico = ?',
                        [hashedPassword, admin.email]
                    );
                    
                    console.log(`✅ Contraseña actualizada para ${admin.email}`);
                } else {
                    // Crear nuevo usuario
                    const hashedPassword = await bcrypt.hash(admin.password, 10);
                    
                    await connection.execute(
                        `INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin, fecha_registro)
                         VALUES (?, ?, ?, TRUE, NOW())`,
                        [admin.email, hashedPassword, admin.nombre]
                    );
                    
                    console.log(`✅ Admin creado: ${admin.email}`);
                }
            } catch (error) {
                console.error(`❌ Error con ${admin.email}:`, error.message);
            }
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        console.log('✅ Proceso completado\n');
        console.log('📝 Credenciales de acceso:\n');
        
        ADMINS.forEach((admin, index) => {
            console.log(`${index + 1}. ${admin.nombre}`);
            console.log(`   Email: ${admin.email}`);
            console.log(`   Password: ${admin.password}\n`);
        });

        console.log('🔗 Login: http://localhost:3000/login.html\n');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

createAdmins();
