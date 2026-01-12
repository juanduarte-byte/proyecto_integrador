require('dotenv').config();
const db = require('./src/config/db');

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

async function continuar() {
  console.log('\n🚀 Continuando población de datos...\n');
  
  try {
    console.log('🔌 Conectando...');
    await db.query('SELECT 1');
    console.log('✅ Conectado\n');
    
    // Obtener IDs existentes
    const [usuarios] = await db.query('SELECT id_usuario FROM Usuarios ORDER BY id_usuario');
    const userIds = usuarios.map(u => u.id_usuario);
    const [perfiles] = await db.query('SELECT id_perfil FROM Perfiles ORDER BY id_perfil');
    const perfilIds = perfiles.map(p => p.id_perfil);
    
    console.log(`📊 Encontrados ${userIds.length} usuarios y ${perfilIds.length} perfiles\n`);
    
    // 7. MUESTRAS MULTIMEDIA (500)
    console.log('🎬 Insertando 500 muestras multimedia...');
    for (let i = 0; i < 500; i++) {
      const tipo = randomItem(['audio', 'audio', 'video']);
      const ext = tipo === 'audio' ? 'mp3' : 'mp4';
      await db.query(
        'INSERT INTO Muestras_Multimedia (id_perfil, tipo, ruta_archivo, fecha_subida, descripcion) VALUES (?, ?, ?, ?, ?)',
        [randomItem(perfilIds), tipo, `/uploads/${tipo}s/sample_${i + 1}.${ext}`, randomDate(180), `Muestra de ${tipo}`]
      );
      
      if ((i + 1) % 100 === 0) console.log(`  ✓ ${i + 1} muestras`);
    }
    console.log('✅ 500 muestras completadas\n');
    
    // 8. MENSAJES (1000)
    console.log('💬 Insertando 1000 mensajes...');
    const mensajesTexto = ['¡Hola! ¿Te gustaría colaborar?', 'Me encantó tu perfil', '¿Estás disponible?', 'Excelente trabajo'];
    for (let i = 0; i < 1000; i++) {
      const remitente = randomItem(userIds);
      let destinatario = randomItem(userIds);
      while (destinatario === remitente) destinatario = randomItem(userIds);
      
      await db.query(
        'INSERT INTO Mensajes (id_remitente, id_destinatario, tipo, contenido, fecha_envio, estado_lectura) VALUES (?, ?, ?, ?, ?, ?)',
        [remitente, destinatario, 'texto', randomItem(mensajesTexto), randomDate(90), randomInt(0, 1)]
      );
      
      if ((i + 1) % 200 === 0) console.log(`  ✓ ${i + 1} mensajes`);
    }
    console.log('✅ 1000 mensajes completados\n');
    
    // 9. REFERENCIAS (400)
    console.log('⭐ Insertando 400 referencias...');
    const comentarios = ['Excelente músico', 'Gran experiencia', 'Muy talentoso', 'Recomendado'];
    for (let i = 0; i < 400; i++) {
      const autor = randomItem(userIds);
      let referenciado = randomItem(userIds);
      while (referenciado === autor) referenciado = randomItem(userIds);
      
      await db.query(
        'INSERT INTO Referencias (id_autor, id_referenciado, calificacion, comentario, fecha) VALUES (?, ?, ?, ?, ?)',
        [autor, referenciado, randomInt(3, 5), randomItem(comentarios), randomDate(180)]
      );
      
      if ((i + 1) % 100 === 0) console.log(`  ✓ ${i + 1} referencias`);
    }
    console.log('✅ 400 referencias completadas\n');
    
    // 10. EVENTOS (250)
    console.log('📅 Insertando 250 eventos...');
    const titulosEventos = ['Jam Session', 'Concierto', 'Festival', 'Noche de Jazz', 'Open Mic'];
    const lugares = ['Café Central', 'Bar El Músico', 'Teatro', 'Plaza', 'Club'];
    for (let i = 0; i < 250; i++) {
      await db.query(
        'INSERT INTO Eventos (titulo, descripcion, fecha_evento, lugar, id_organizador, fecha_creacion, fecha_actualizacion) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [`${randomItem(titulosEventos)} #${i + 1}`, 'Evento de música', randomFutureDate(180), randomItem(lugares), randomItem(userIds), randomDate(60), randomDate(30)]
      );
      
      if ((i + 1) % 50 === 0) console.log(`  ✓ ${i + 1} eventos`);
    }
    const [eventos] = await db.query('SELECT id_evento FROM Eventos');
    const eventoIds = eventos.map(e => e.id_evento);
    console.log('✅ 250 eventos completados\n');
    
    // 11. PARTICIPACIONES (750)
    console.log('🎫 Insertando participaciones...');
    let count = 0;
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
        [reportante, reportado, randomItem(motivos), 'Descripción del reporte', randomDate(90)]
      );
      
      if ((i + 1) % 50 === 0) console.log(`  ✓ ${i + 1} reportes`);
    }
    console.log('✅ 150 reportes completados\n');
    
    console.log('═══════════════════════════════════════');
    console.log('✅ POBLACIÓN COMPLETADA');
    console.log('═══════════════════════════════════════\n');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  } finally {
    await db.end();
  }
}

continuar();
