require('dotenv').config();
const db = require('./src/config/db');

async function checkConfiguraciones() {
  try {
    console.log('🔍 Verificando tabla Configuraciones...\n');

    // 1. Verificar si la tabla existe
    console.log('1️⃣ Verificando existencia de tabla Configuraciones...');
    const [tables] = await db.execute(`
      SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'Configuraciones'
    `, [process.env.MYSQLDATABASE]);

    if (tables.length === 0) {
      console.log('❌ La tabla Configuraciones NO existe en la base de datos\n');
      console.log('📝 Necesitas crear la tabla con este SQL:');
      console.log(`
CREATE TABLE Configuraciones (
    id_configuracion INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL UNIQUE,
    
    -- Notificaciones
    notificaciones_email BOOLEAN DEFAULT TRUE,
    notificaciones_push BOOLEAN DEFAULT TRUE,
    notificaciones_mensajes BOOLEAN DEFAULT TRUE,
    notificaciones_eventos BOOLEAN DEFAULT TRUE,
    
    -- Privacidad
    perfil_visible ENUM('publico', 'privado', 'solo_contactos') DEFAULT 'publico',
    mostrar_email BOOLEAN DEFAULT FALSE,
    permitir_mensajes ENUM('todos', 'solo_contactos', 'nadie') DEFAULT 'todos',
    
    -- Preferencias
    idioma VARCHAR(10) DEFAULT 'es',
    tema ENUM('claro', 'oscuro', 'auto') DEFAULT 'auto',
    zona_horaria VARCHAR(50) DEFAULT 'America/Mexico_City',
    
    -- Timestamps
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE,
    INDEX idx_usuario (id_usuario)
);
      `);
      process.exit(1);
    }

    console.log('✅ La tabla Configuraciones existe\n');

    // 2. Verificar estructura de la tabla
    console.log('2️⃣ Estructura de la tabla:');
    const [columns] = await db.execute('DESCRIBE Configuraciones');
    console.table(columns);

    // 3. Contar configuraciones
    console.log('\n3️⃣ Contando configuraciones...');
    const [countResult] = await db.execute('SELECT COUNT(*) as total FROM Configuraciones');
    console.log(`Total de configuraciones: ${countResult[0].total}`);

    // 4. Verificar perfiles sin configuración
    console.log('\n4️⃣ Verificando perfiles sin configuración...');
    const [perfilesSinConfig] = await db.execute(`
      SELECT 
        u.id_usuario,
        u.nombre_completo,
        u.correo_electronico,
        p.id_perfil
      FROM Usuarios u
      LEFT JOIN Perfiles p ON u.id_usuario = p.id_usuario
      LEFT JOIN Configuraciones c ON u.id_usuario = c.id_usuario
      WHERE p.id_perfil IS NOT NULL 
        AND c.id_configuracion IS NULL
        AND u.estado_cuenta = 'activo'
      LIMIT 10
    `);

    if (perfilesSinConfig.length > 0) {
      console.log(`⚠️  Encontrados ${perfilesSinConfig.length} perfiles sin configuración:`);
      console.table(perfilesSinConfig);
    } else {
      console.log('✅ Todos los perfiles tienen configuración');
    }

    // 5. Verificar usuarios sin configuración
    console.log('\n5️⃣ Verificando usuarios sin configuración...');
    const [usuariosSinConfig] = await db.execute(`
      SELECT 
        u.id_usuario,
        u.nombre_completo,
        u.correo_electronico,
        u.es_admin
      FROM Usuarios u
      LEFT JOIN Configuraciones c ON u.id_usuario = c.id_usuario
      WHERE c.id_configuracion IS NULL
        AND u.estado_cuenta = 'activo'
      LIMIT 10
    `);

    if (usuariosSinConfig.length > 0) {
      console.log(`⚠️  Encontrados ${usuariosSinConfig.length} usuarios sin configuración:`);
      console.table(usuariosSinConfig);
    } else {
      console.log('✅ Todos los usuarios tienen configuración');
    }

    // 6. Muestra de configuraciones existentes
    console.log('\n6️⃣ Muestra de configuraciones existentes:');
    const [sampleConfigs] = await db.execute(`
      SELECT 
        c.id_configuracion,
        c.id_usuario,
        u.nombre_completo,
        c.notificaciones_email,
        c.perfil_visible,
        c.tema,
        c.idioma
      FROM Configuraciones c
      JOIN Usuarios u ON c.id_usuario = u.id_usuario
      LIMIT 5
    `);

    if (sampleConfigs.length > 0) {
      console.table(sampleConfigs);
    } else {
      console.log('No hay configuraciones en la base de datos');
    }

    console.log('\n✅ Verificación completada');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    process.exit(0);
  }
}

checkConfiguraciones();
