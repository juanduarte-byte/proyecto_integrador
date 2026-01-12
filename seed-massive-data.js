require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('./src/config/db');

// Datos de ejemplo para generar contenido realista
const nombres = ['Juan', 'María', 'Carlos', 'Ana', 'Luis', 'Carmen', 'Pedro', 'Laura', 'Miguel', 'Sofia', 'Diego', 'Elena', 'Javier', 'Isabel', 'Antonio', 'Patricia', 'Francisco', 'Rosa', 'Manuel', 'Teresa'];
const apellidos = ['García', 'Rodríguez', 'Martínez', 'López', 'González', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Cruz', 'Morales', 'Reyes', 'Jiménez', 'Hernández', 'Ruiz', 'Mendoza'];

const instrumentos = [
  { nombre: 'Guitarra Acústica', categoria: 'Cuerdas' },
  { nombre: 'Guitarra Eléctrica', categoria: 'Cuerdas' },
  { nombre: 'Bajo Eléctrico', categoria: 'Cuerdas' },
  { nombre: 'Piano', categoria: 'Teclados' },
  { nombre: 'Teclado', categoria: 'Teclados' },
  { nombre: 'Batería', categoria: 'Percusión' },
  { nombre: 'Violín', categoria: 'Cuerdas' },
  { nombre: 'Saxofón', categoria: 'Vientos' },
  { nombre: 'Trompeta', categoria: 'Vientos' },
  { nombre: 'Flauta', categoria: 'Vientos' },
  { nombre: 'Clarinete', categoria: 'Vientos' },
  { nombre: 'Ukelele', categoria: 'Cuerdas' },
  { nombre: 'Armónica', categoria: 'Vientos' },
  { nombre: 'Acordeón', categoria: 'Vientos' },
  { nombre: 'Violonchelo', categoria: 'Cuerdas' },
  { nombre: 'Contrabajo', categoria: 'Cuerdas' },
  { nombre: 'Percusión Latina', categoria: 'Percusión' },
  { nombre: 'Sintetizador', categoria: 'Electrónico' },
  { nombre: 'DJ Controller', categoria: 'Electrónico' },
  { nombre: 'Voz', categoria: 'Vocal' }
];

const generos = [
  'Rock', 'Pop', 'Jazz', 'Blues', 'Metal', 'Punk', 'Reggae', 'Hip Hop',
  'R&B', 'Soul', 'Funk', 'Disco', 'House', 'Techno', 'Trance', 'Dubstep',
  'Country', 'Folk', 'Indie', 'Alternative', 'Grunge', 'Ska', 'Salsa',
  'Merengue', 'Bachata', 'Cumbia', 'Reggaeton', 'Trap', 'EDM', 'Ambient'
];

const experiencias = ['principiante', 'intermedio', 'avanzado', 'profesional'];
const objetivos = [
  'Formar una banda',
  'Colaborar en proyectos',
  'Aprender nuevos estilos',
  'Tocar en vivo',
  'Grabar música',
  'Networking musical',
  'Enseñar música',
  'Producción musical'
];

const motivosReporte = [
  'Contenido inapropiado',
  'Spam',
  'Acoso',
  'Información falsa',
  'Comportamiento sospechoso',
  'Violación de términos'
];

const titulosEventos = [
  'Jam Session Abierta',
  'Concierto Acústico',
  'Festival de Rock',
  'Noche de Jazz',
  'Open Mic Night',
  'Batalla de Bandas',
  'Taller de Música',
  'Sesión de Grabación',
  'Ensayo General',
  'Presentación en Vivo'
];

const lugares = [
  'Café Central', 'Bar El Músico', 'Teatro Municipal', 'Plaza Principal',
  'Estudio de Grabación', 'Sala de Ensayo', 'Parque Central', 'Club Nocturno',
  'Centro Cultural', 'Auditorio', 'Casa de la Música', 'Terraza Lounge'
];

// Función para generar email único
function generarEmail(nombre, apellido, index) {
  const nombreLimpio = nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const apellidoLimpio = apellido.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return `${nombreLimpio}.${apellidoLimpio}${index}@jamconnect.com`;
}

// Función para obtener elemento aleatorio de un array
function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// Función para obtener número aleatorio en rango
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Función para obtener fecha aleatoria en los últimos N días
function randomDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - randomInt(0, daysAgo));
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

// Función para obtener fecha futura aleatoria
function randomFutureDate(daysAhead) {
  const date = new Date();
  date.setDate(date.getDate() + randomInt(1, daysAhead));
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

async function seedMassiveData() {
  console.log('🚀 Iniciando población masiva de datos...\n');

  try {
    // Verificar conexión
    console.log('🔌 Verificando conexión a la base de datos...');
    await db.query('SELECT 1');
    console.log('✅ Conexión establecida\n');

    // Limpiar tablas existentes
    console.log('🧹 Limpiando tablas existentes...');
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    
    const tablas = [
      'Reportes', 'Bloqueos', 'Participaciones_Eventos', 'Eventos',
      'Referencias', 'Mensajes', 'Muestras_Multimedia',
      'Perfil_Generos', 'Perfil_Instrumentos', 'Perfiles',
      'Generos', 'Instrumentos', 'Usuarios'
    ];
    
    for (const tabla of tablas) {
      await db.query(`TRUNCATE TABLE ${tabla}`);
      console.log(`  ✓ ${tabla} limpiada`);
    }
    
    await db.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('✅ Todas las tablas limpiadas\n');

    // Hash de contraseña por defecto
    console.log('🔐 Generando hash de contraseña...');
    const defaultPassword = await bcrypt.hash('Password123!', 10);
    console.log('✅ Hash generado\n');

    // 1. USUARIOS (300)
    console.log('👥 Insertando 300 usuarios...');
    const usuarios = [];
    for (let i = 1; i <= 300; i++) {
      const nombre = randomItem(nombres);
      const apellido = randomItem(apellidos);
      const email = generarEmail(nombre, apellido, i);
      const nombreCompleto = `${nombre} ${apellido}`;
      const esAdmin = i <= 5; // Primeros 5 son admins
      
      usuarios.push([
        email,
        defaultPassword,
        nombreCompleto,
        esAdmin,
        randomDate(365),
        randomDate(30),
        randomItem(['activo', 'activo', 'activo', 'suspendido']) // 75% activos
      ]);
    }

    await db.query(
      `INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin, fecha_registro, fecha_ultimo_acceso, estado_cuenta) 
       VALUES ?`,
      [usuarios]
    );
    console.log('✅ 300 usuarios insertados\n');

    // Obtener IDs de usuarios
    const [usuariosDB] = await db.query('SELECT id_usuario FROM Usuarios ORDER BY id_usuario');
    const userIds = usuariosDB.map(u => u.id_usuario);

    // 2. INSTRUMENTOS (20)
    console.log('🎸 Insertando instrumentos...');
    await db.query(
      `INSERT INTO Instrumentos (nombre, categoria) VALUES ?`,
      [instrumentos.map(i => [i.nombre, i.categoria])]
    );
    const [instrumentosDB] = await db.query('SELECT id_instrumento FROM Instrumentos');
    const instrumentoIds = instrumentosDB.map(i => i.id_instrumento);
    console.log(`✅ ${instrumentoIds.length} instrumentos insertados\n`);

    // 3. GÉNEROS (30)
    console.log('🎵 Insertando géneros...');
    await db.query(
      `INSERT INTO Generos (nombre) VALUES ?`,
      [generos.map(g => [g])]
    );
    const [generosDB] = await db.query('SELECT id_genero FROM Generos');
    const generoIds = generosDB.map(g => g.id_genero);
    console.log(`✅ ${generoIds.length} géneros insertados\n`);

    // 4. PERFILES (300 - uno por usuario)
    console.log('📝 Insertando 300 perfiles...');
    const perfiles = userIds.map(userId => [
      userId,
      `Músico apasionado con ${randomInt(1, 20)} años de experiencia. Me encanta colaborar y crear música.`,
      randomItem(experiencias),
      randomItem(objetivos),
      randomItem(['publico', 'publico', 'publico', 'privado', 'solo_contactos']), // 60% público
      randomDate(365),
      randomDate(30)
    ]);

    await db.query(
      `INSERT INTO Perfiles (id_usuario, descripcion_breve, experiencia, objetivos, visibilidad, fecha_creacion, fecha_actualizacion) 
       VALUES ?`,
      [perfiles]
    );
    const [perfilesDB] = await db.query('SELECT id_perfil FROM Perfiles ORDER BY id_perfil');
    const perfilIds = perfilesDB.map(p => p.id_perfil);
    console.log('✅ 300 perfiles insertados\n');

    // 5. PERFIL_INSTRUMENTOS (600 - cada perfil tiene 2-3 instrumentos)
    console.log('🎹 Asignando instrumentos a perfiles...');
    const perfilInstrumentos = [];
    for (const perfilId of perfilIds) {
      const numInstrumentos = randomInt(1, 3);
      const instrumentosSeleccionados = new Set();
      
      while (instrumentosSeleccionados.size < numInstrumentos) {
        instrumentosSeleccionados.add(randomItem(instrumentoIds));
      }
      
      for (const instrumentoId of instrumentosSeleccionados) {
        perfilInstrumentos.push([perfilId, instrumentoId]);
      }
    }

    await db.query(
      `INSERT INTO Perfil_Instrumentos (id_perfil, id_instrumento) VALUES ?`,
      [perfilInstrumentos]
    );
    console.log(`✅ ${perfilInstrumentos.length} relaciones perfil-instrumento insertadas\n`);

    // 6. PERFIL_GENEROS (900 - cada perfil tiene 3-4 géneros)
    console.log('🎼 Asignando géneros a perfiles...');
    const perfilGeneros = [];
    for (const perfilId of perfilIds) {
      const numGeneros = randomInt(2, 4);
      const generosSeleccionados = new Set();
      
      while (generosSeleccionados.size < numGeneros) {
        generosSeleccionados.add(randomItem(generoIds));
      }
      
      for (const generoId of generosSeleccionados) {
        perfilGeneros.push([perfilId, generoId]);
      }
    }

    await db.query(
      `INSERT INTO Perfil_Generos (id_perfil, id_genero) VALUES ?`,
      [perfilGeneros]
    );
    console.log(`✅ ${perfilGeneros.length} relaciones perfil-género insertadas\n`);

    // 7. MUESTRAS MULTIMEDIA (500)
    console.log('🎬 Insertando 500 muestras multimedia...');
    const muestras = [];
    for (let i = 0; i < 500; i++) {
      const perfilId = randomItem(perfilIds);
      const tipo = randomItem(['audio', 'audio', 'video']); // 66% audio
      const extension = tipo === 'audio' ? 'mp3' : 'mp4';
      
      muestras.push([
        perfilId,
        tipo,
        `/uploads/${tipo}s/sample_${i + 1}.${extension}`,
        randomDate(180),
        `Muestra de ${tipo} - ${randomItem(['Ensayo', 'Concierto', 'Estudio', 'Jam Session'])}`
      ]);
    }

    await db.query(
      `INSERT INTO Muestras_Multimedia (id_perfil, tipo, ruta_archivo, fecha_subida, descripcion) 
       VALUES ?`,
      [muestras]
    );
    console.log('✅ 500 muestras multimedia insertadas\n');

    // 8. MENSAJES (1000)
    console.log('💬 Insertando 1000 mensajes...');
    const mensajes = [];
    const mensajesTexto = [
      '¡Hola! ¿Te gustaría colaborar en un proyecto?',
      'Me encantó tu perfil, deberíamos hacer una jam session',
      '¿Estás disponible para tocar este fin de semana?',
      'Excelente trabajo en el último concierto',
      '¿Conoces algún buen lugar para ensayar?',
      'Estoy buscando un bajista para mi banda',
      '¿Qué opinas de este género musical?',
      'Podríamos grabar algo juntos',
      'Vi tu video, ¡increíble técnica!',
      '¿Tienes experiencia en producción?'
    ];

    for (let i = 0; i < 1000; i++) {
      const remitente = randomItem(userIds);
      let destinatario = randomItem(userIds);
      
      // Asegurar que no se envíe mensaje a sí mismo
      while (destinatario === remitente) {
        destinatario = randomItem(userIds);
      }
      
      mensajes.push([
        remitente,
        destinatario,
        randomItem(['texto', 'texto', 'texto', 'imagen']), // 75% texto
        randomItem(mensajesTexto),
        randomDate(90),
        randomInt(0, 1) // 50% leídos
      ]);
    }

    await db.query(
      `INSERT INTO Mensajes (id_remitente, id_destinatario, tipo, contenido, fecha_envio, estado_lectura) 
       VALUES ?`,
      [mensajes]
    );
    console.log('✅ 1000 mensajes insertados\n');

    // 9. REFERENCIAS (400)
    console.log('⭐ Insertando 400 referencias...');
    const referencias = [];
    const comentarios = [
      'Excelente músico, muy profesional',
      'Gran experiencia trabajando juntos',
      'Muy talentoso y comprometido',
      'Recomendado al 100%',
      'Increíble técnica y creatividad',
      'Puntual y responsable',
      'Gran compañero de banda',
      'Muy versátil en diferentes géneros'
    ];

    for (let i = 0; i < 400; i++) {
      const autor = randomItem(userIds);
      let referenciado = randomItem(userIds);
      
      while (referenciado === autor) {
        referenciado = randomItem(userIds);
      }
      
      referencias.push([
        autor,
        referenciado,
        randomInt(3, 5), // Calificaciones entre 3 y 5
        randomItem(comentarios),
        randomDate(180)
      ]);
    }

    await db.query(
      `INSERT INTO Referencias (id_autor, id_referenciado, calificacion, comentario, fecha) 
       VALUES ?`,
      [referencias]
    );
    console.log('✅ 400 referencias insertadas\n');

    // 10. EVENTOS (250)
    console.log('📅 Insertando 250 eventos...');
    const eventos = [];
    for (let i = 0; i < 250; i++) {
      const organizador = randomItem(userIds);
      const titulo = randomItem(titulosEventos);
      const lugar = randomItem(lugares);
      
      eventos.push([
        `${titulo} #${i + 1}`,
        `Evento de música en vivo. Ven y disfruta de una gran experiencia musical en ${lugar}.`,
        randomFutureDate(180),
        lugar,
        organizador,
        randomDate(60),
        randomDate(30)
      ]);
    }

    await db.query(
      `INSERT INTO Eventos (titulo, descripcion, fecha_evento, lugar, id_organizador, fecha_creacion, fecha_actualizacion) 
       VALUES ?`,
      [eventos]
    );
    const [eventosDB] = await db.query('SELECT id_evento FROM Eventos');
    const eventoIds = eventosDB.map(e => e.id_evento);
    console.log('✅ 250 eventos insertados\n');

    // 11. PARTICIPACIONES_EVENTOS (750)
    console.log('🎫 Insertando 750 participaciones en eventos...');
    const participaciones = [];
    const estados = ['confirmado', 'interesado', 'invitado', 'rechazado'];
    
    for (let i = 0; i < 750; i++) {
      const evento = randomItem(eventoIds);
      const usuario = randomItem(userIds);
      const estado = randomItem(estados);
      
      participaciones.push([evento, usuario, estado]);
    }

    // Insertar ignorando duplicados
    for (const participacion of participaciones) {
      try {
        await db.query(
          `INSERT IGNORE INTO Participaciones_Eventos (id_evento, id_usuario, estado_participacion) 
           VALUES (?, ?, ?)`,
          participacion
        );
      } catch (error) {
        // Ignorar errores de duplicados
      }
    }
    console.log('✅ Participaciones en eventos insertadas\n');

    // 12. BLOQUEOS (100)
    console.log('🚫 Insertando 100 bloqueos...');
    const bloqueos = [];
    for (let i = 0; i < 100; i++) {
      const bloqueador = randomItem(userIds);
      let bloqueado = randomItem(userIds);
      
      while (bloqueado === bloqueador) {
        bloqueado = randomItem(userIds);
      }
      
      bloqueos.push([
        bloqueador,
        bloqueado,
        randomDate(180)
      ]);
    }

    for (const bloqueo of bloqueos) {
      try {
        await db.query(
          `INSERT IGNORE INTO Bloqueos (id_bloqueador, id_bloqueado, fecha_bloqueo) 
           VALUES (?, ?, ?)`,
          bloqueo
        );
      } catch (error) {
        // Ignorar errores de duplicados
      }
    }
    console.log('✅ 100 bloqueos insertados\n');

    // 13. REPORTES (150)
    console.log('🚩 Insertando 150 reportes...');
    const reportes = [];
    for (let i = 0; i < 150; i++) {
      const reportante = randomItem(userIds);
      let reportado = randomItem(userIds);
      
      while (reportado === reportante) {
        reportado = randomItem(userIds);
      }
      
      reportes.push([
        reportante,
        reportado,
        randomItem(motivosReporte),
        'Descripción adicional del reporte con más detalles sobre la situación.',
        randomDate(90)
      ]);
    }

    await db.query(
      `INSERT INTO Reportes (id_reportante, id_reportado, motivo, descripcion_adicional, fecha_reporte) 
       VALUES ?`,
      [reportes]
    );
    console.log('✅ 150 reportes insertados\n');

    // RESUMEN FINAL
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ POBLACIÓN MASIVA DE DATOS COMPLETADA');
    console.log('═══════════════════════════════════════════════════════\n');
    
    console.log('📊 RESUMEN DE DATOS INSERTADOS:\n');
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
    console.log('  🎫 Participaciones Eventos:     ~750');
    console.log('  🚫 Bloqueos:                    100');
    console.log('  🚩 Reportes:                    150');
    console.log('\n═══════════════════════════════════════════════════════');
    console.log('🎉 ¡Base de datos lista para usar!');
    console.log('═══════════════════════════════════════════════════════\n');

    console.log('📝 CREDENCIALES DE ACCESO:\n');
    console.log('  Email: juan.garcia1@jamconnect.com');
    console.log('  Password: Password123!');
    console.log('  Rol: Administrador\n');

  } catch (error) {
    console.error('❌ Error durante la población de datos:', error);
    throw error;
  } finally {
    await db.end();
  }
}

// Ejecutar el script
console.log('Iniciando script...');

seedMassiveData()
  .then(() => {
    console.log('✅ Script completado exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error fatal:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
  });
