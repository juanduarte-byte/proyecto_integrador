require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./src/config/db');

// Datos de ejemplo
const nombres = ['Juan', 'María', 'Carlos', 'Ana', 'Luis', 'Carmen', 'Pedro', 'Laura', 'Miguel', 'Sofia', 'Diego', 'Elena', 'Javier', 'Isabel', 'Antonio', 'Patricia', 'Francisco', 'Rosa', 'Manuel', 'Teresa'];
const apellidos = ['García', 'Rodríguez', 'Martínez', 'López', 'González', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Cruz', 'Morales', 'Reyes', 'Jiménez', 'Hernández', 'Ruiz', 'Mendoza'];

const instrumentos = [
  ['Guitarra Acústica', 'Cuerdas'], ['Guitarra Eléctrica', 'Cuerdas'], ['Bajo Eléctrico', 'Cuerdas'],
  ['Piano', 'Teclados'], ['Teclado', 'Teclados'], ['Batería', 'Percusión'], ['Violín', 'Cuerdas'],
  ['Saxofón', 'Vientos'], ['Trompeta', 'Vientos'], ['Flauta', 'Vientos'], ['Clarinete', 'Vientos'],
  ['Ukelele', 'Cuerdas'], ['Armónica', 'Vientos'], ['Acordeón', 'Vientos'], ['Violonchelo', 'Cuerdas'],
  ['Contrabajo', 'Cuerdas'], ['Percusión Latina', 'Percusión'], ['Sintetizador', 'Electrónico'],
  ['DJ Controller', 'Electrónico'], ['Voz', 'Vocal']
];

const generos = ['Rock', 'Pop', 'Jazz', 'Blues', 'Metal', 'Punk', 'Reggae', 'Hip Hop', 'R&B', 'Soul', 'Funk', 'Disco', 'House', 'Techno', 'Trance', 'Dubstep', 'Country', 'Folk', 'Indie', 'Alternative', 'Grunge', 'Ska', 'Salsa', 'Merengue', 'Bachata', 'Cumbia', 'Reggaeton', 'Trap', 'EDM', 'Ambient'];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - randomInt(0, daysAgo));
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function randomFutureDate(daysAhead) {
  const date = new Date();
  date.setDate(date.getDate() + randomInt(1, daysAhead));
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

async function seed() {
  console.log('\n🚀 Iniciando población masiva de datos...\n');
  
  try {
    // Verificar conexión
    console.log('🔌 Verificando conexión...');
    await db.query('SELECT 1');
    console.log('✅ Conectado\n');
    
    // Limpiar tablas
    console.log('🧹 Limpiando tablas...');
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    const tablas = ['Reportes', 'Bloqueos', 'Participaciones_Eventos', 'Eventos', 'Referencias', 'Mensajes', 'Muestras_Multimedia', 'Perfil_Generos', 'Perfil_Instrumentos', 'Perfiles', 'Generos', 'Instrumentos', 'Usuarios'];
    for (const tabla of tablas) {
      await db.query(`TRUNCATE TABLE ${tabla}`);
    }
    await db.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✅ Tablas limpiadas\n');
    
    // Password
    console.log('🔐 Generando password...');
    const password = await bcrypt.hash('Password123!', 10);
    console.log('✅ Password generado\n');
    
    // 1. USUARIOS (300)
    console.log('👥 Insertando 300 usuarios...');
    for (let i = 1; i <= 300; i++) {
      const nombre = randomItem(nombres);
      const apellido = randomItem(apellidos);
      const email = `${nombre.toLowerCase()}.${apellido.toLowerCase()}${i}@jamconnect.com`;
      const nombreCompleto = `${nombre} ${apellido}`;
      const esAdmin = i <= 5;
      
      await db.query(
        'INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin, fecha_registro, fecha_ultimo_acceso, estado_cuenta) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [email, password, nombreCompleto, esAdmin, randomDate(365), randomDate(30), randomItem(['activo', 'activo', 'activo', 'suspendido'])]
      );
      
      if (i % 50 === 0) console.log(`  ✓ ${i} usuarios insertados`);
    }
    console.log('✅ 300 usuarios completados\n');
    
    // Obtener IDs
    const [usuarios] = await db.query('SELECT id_usuario FROM Usuarios ORDER BY id_usuario');
    const userIds = usuarios.map(u => u.id_usuario);
    
    // 2. INSTRUMENTOS (20)
    console.log('🎸 Insertando instrumentos...');
    for (const [nombre, categoria] of instrumentos) {
      await db.query('INSERT INTO Instrumentos (nombre, categoria) VALUES (?, ?)', [nombre, categoria]);
    }
    const [instrumentosDB] = await db.query('SELECT id_instrumento FROM Instrumentos');
    const instrumentoIds = instrumentosDB.map(i => i.id_instrumento);
    console.log(`✅ ${instrumentoIds.length} instrumentos insertados\n`);
    
    // 3. GÉNEROS (30)
    console.log('🎵 Insertando géneros...');
    for (const genero of generos) {
      await db.query('INSERT INTO Generos (nombre) VALUES (?)', [genero]);
    }
    const [generosDB] = await db.query('SELECT id_genero FROM Generos');
    const generoIds = generosDB.map(g => g.id_genero);
    console.log(`✅ ${generoIds.length} géneros insertados\n`);
    
    // 4. PERFILES (300)
    console.log('📝 Insertando 300 perfiles...');
    for (let i = 0; i < userIds.length; i++) {
      await db.query(
        'INSERT INTO Perfiles (id_usuario, descripcion_breve, experiencia, objetivos, visibilidad, fecha_creacion, fecha_actualizacion) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          userIds[i],
          `Músico apasionado con ${randomInt(1, 20)} años de experiencia.`,
          randomItem(['principiante', 'intermedio', 'avanzado', 'profesional']),
          randomItem(['Formar una banda', 'Colaborar en proyectos', 'Tocar en vivo']),
          randomItem(['publico', 'publico', 'publico', 'privado']),
          randomDate(365),
          randomDate(30)
        ]
      );
      
      if ((i + 1) % 50 === 0) console.log(`  ✓ ${i + 1} perfiles insertados`);
    }
    const [perfiles] = await db.query('SELECT id_perfil FROM Perfiles ORDER BY id_perfil');
    const perfilIds = perfiles.map(p => p.id_perfil);
    console.log('✅ 300 perfiles completados\n');
    
    // 5. PERFIL_INSTRUMENTOS (600)
    console.log('🎹 Asignando instrumentos a perfiles...');
    let count = 0;
    for (const perfilId of perfilIds) {
      const numInstrumentos = randomInt(1, 3);
      const instrumentosSeleccionados = new Set();
      while (instrumentosSeleccionados.size < numInstrumentos) {
        instrumentosSeleccionados.add(randomItem(instrumentoIds));
      }
      for (const instrumentoId of instrumentosSeleccionados) {
        await db.query('INSERT INTO Perfil_Instrumentos (id_perfil, id_instrumento) VALUES (?, ?)', [perfilId, instrumentoId]);
        count++;
      }
    }
    console.log(`✅ ${count} relaciones perfil-instrumento insertadas\n`);
    
    // 6. PERFIL_GENEROS (900)
    console.log('🎼 Asignando géneros a perfiles...');
    count = 0;
    for (const perfilId of perfilIds) {
      const numGeneros = randomInt(2, 4);
      const generosSeleccionados = new Set();
      while (generosSeleccionados.size < numGeneros) {
        generosSeleccionados.add(randomItem(generoIds));
      }
      for (const generoId of generosSeleccionados) {
        await db.query('INSERT INTO Perfil_Generos (id_perfil, id_genero) VALUES (?, ?)', [perfilId, generoId]);
        count++;
      }
    }
    console.log(`✅ ${count} relaciones perfil-género insertadas\n`);
    
    // 7. MUESTRAS MULTIMEDIA (500)
    console.log('🎬 Insertando 500 muestras multimedia...');
    for (let i = 0; i < 500; i++) {
      const tipo = randomItem(['audio', 'audio', 'video']);
      const ext = tipo === 'audio' ? 'mp3' : 'mp4';
      await db.query(
        'INSERT INTO Muestras_Multimedia (id_perfil, tipo, ruta_archivo, fecha_subida, descripcion) VALUES (?, ?, ?, ?, ?)',
        [randomItem(perfilIds), tipo, `/uploads/${tipo}s/sample_${i + 1}.${ext}`, randomDate(180), `Muestra de ${tipo}`]
      );
      
      if ((i + 1) % 100 === 0) console.log(`  ✓ ${i + 1} muestras insertadas`);
    }
    console.log('✅ 500 muestras completadas\n');
    
    // 8. MENSAJES (1000)
    console.log('💬 Insertando 1000 mensajes...');
    const mensajesTexto = ['¡Hola! ¿Te gustaría colaborar?', 'Me encantó tu perfil', '¿Estás disponible este fin de semana?', 'Excelente trabajo', '¿Conoces algún lugar para ensayar?'];
    for (let i = 0; i < 1000; i++) {
      const remitente = randomItem(userIds);
      let destinatario = randomItem(userIds);
      while (destinatario === remitente) destinatario = randomItem(userIds);
      
      await db.query(
        'INSERT INTO Mensajes (id_remitente, id_destinatario, tipo, contenido, fecha_envio, estado_lectura) VALUES (?, ?, ?, ?, ?, ?)',
        [remitente, destinatario, randomItem(['texto', 'texto', 'texto', 'imagen']), randomItem(mensajesTexto), randomDate(90), randomInt(0, 1)]
      );
      
      if ((i + 1) % 200 === 0) console.log(`  ✓ ${i + 1} mensajes insertados`);
    }
    console.log('✅ 1000 mensajes completados\n');
    
    // 9. REFERENCIAS (400)
    console.log('⭐ Insertando 400 referencias...');
    const comentarios = ['Excelente músico', 'Gran experiencia', 'Muy talentoso', 'Recomendado 100%'];
    for (let i = 0; i < 400; i++) {
      const autor = randomItem(userIds);
      let referenciado = randomItem(userIds);
      while (referenciado === autor) referenciado = randomItem(userIds);
      
      await db.query(
        'INSERT INTO Referencias (id_autor, id_referenciado, calificacion, comentario, fecha) VALUES (?, ?, ?, ?, ?)',
        [autor, referenciado, randomInt(3, 5), randomItem(comentarios), randomDate(180)]
      );
      
      if ((i + 1) % 100 === 0) console.log(`  ✓ ${i + 1} referencias insertadas`);
    }
    console.log('✅ 400 referencias completadas\n');
    
    // 10. EVENTOS (250)
    console.log('📅 Insertando 250 eventos...');
    const titulosEventos = ['Jam Session', 'Concierto Acústico', 'Festival de Rock', 'Noche de Jazz', 'Open Mic Night'];
    const lugares = ['Café Central', 'Bar El Músico', 'Teatro Municipal', 'Plaza Principal', 'Club Nocturno'];
    for (let i = 0; i < 250; i++) {
      await db.query(
        'INSERT INTO Eventos (titulo, descripcion, fecha_evento, lugar, id_organizador, fecha_creacion, fecha_actualizacion) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [`${randomItem(titulosEventos)} #${i + 1}`, 'Evento de música en vivo', randomFutureDate(180), randomItem(lugares), randomItem(userIds), randomDate(60), randomDate(30)]
      );
      
      if ((i + 1) % 50 === 0) console.log(`  ✓ ${i + 1} eventos insertados`);
    }
    const [eventos] = await db.query('SELECT id_evento FROM Eventos');
    const eventoIds = eventos.map(e => e.id_evento);
    console.log('✅ 250 eventos completados\n');
    
    // 11. PARTICIPACIONES_EVENTOS (750)
    console.log('🎫 Insertando participaciones en eventos...');
    count = 0;
    for (let i = 0; i < 750; i++) {
      try {
        await db.query(
          'INSERT IGNORE INTO Participaciones_Eventos (id_evento, id_usuario, estado_participacion) VALUES (?, ?, ?)',
          [randomItem(eventoIds), randomItem(userIds), randomItem(['confirmado', 'interesado', 'invitado'])]
        );
        count++;
      } catch (e) {}
    }
    console.log(`✅ ${count} participaciones insertadas\n`);
    
    // 12. BLOQUEOS (100)
    console.log('🚫 Insertando 100 bloqueos...');
    count = 0;
    for (let i = 0; i < 100; i++) {
      const bloqueador = randomItem(userIds);
      let bloqueado = randomItem(userIds);
      while (bloqueado === bloqueador) bloqueado = randomItem(userIds);
      
      try {
        await db.query('INSERT IGNORE INTO Bloqueos (id_bloqueador, id_bloqueado, fecha_bloqueo) VALUES (?, ?, ?)', [bloqueador, bloqueado, randomDate(180)]);
        count++;
      } catch (e) {}
    }
    console.log(`✅ ${count} bloqueos insertados\n`);
    
    // 13. REPORTES (150)
    console.log('🚩 Insertando 150 reportes...');
    const motivos = ['Contenido inapropiado', 'Spam', 'Acoso', 'Información falsa'];
    for (let i = 0; i < 150; i++) {
      const reportante = randomItem(userIds);
      let reportado = randomItem(userIds);
      while (reportado === reportante) reportado = randomItem(userIds);
      
      await db.query(
        'INSERT INTO Reportes (id_reportante, id_reportado, motivo, descripcion_adicional, fecha_reporte) VALUES (?, ?, ?, ?, ?)',
        [reportante, reportado, randomItem(motivos), 'Descripción adicional del reporte', randomDate(90)]
      );
      
      if ((i + 1) % 50 === 0) console.log(`  ✓ ${i + 1} reportes insertados`);
    }
    console.log('✅ 150 reportes completados\n');
    
    // RESUMEN
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ POBLACIÓN MASIVA COMPLETADA');
    console.log('═══════════════════════════════════════════════════════\n');
    console.log('📊 RESUMEN:\n');
    console.log('  👥 Usuarios:                    300');
    console.log('  🎸 Instrumentos:                 20');
    console.log('  🎵 Géneros:                      30');
    console.log('  📝 Perfiles:                    300');
    console.log('  🎹 Perfil-Instrumentos:         ~600');
    console.log('  🎼 Perfil-Géneros:              ~900');
    console.log('  🎬 Muestras Multimedia:         500');
    console.log('  💬 Mensajes:                   1000');
    console.log('  ⭐ Referencias:                 400');
    console.log('  📅 Eventos:                     250');
    console.log('  🎫 Participaciones:             ~750');
    console.log('  🚫 Bloqueos:                    ~100');
    console.log('  🚩 Reportes:                    150');
    console.log('\n═══════════════════════════════════════════════════════\n');
    console.log('📝 CREDENCIALES:\n');
    console.log('  Email: juan.garcia1@jamconnect.com');
    console.log('  Password: Password123!\n');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error(error.stack);
  } finally {
    await db.end();
  }
}

seed();
