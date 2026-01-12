/**
 * Script de Seed Completo para JAMConnect
 * Genera 300 registros de datos de prueba
 * 
 * Incluye:
 * - 3 Administradores específicos
 * - 50 Usuarios regulares
 * - 50 Perfiles completos
 * - 30 Instrumentos
 * - 20 Géneros
 * - 40 Eventos
 * - 50 Mensajes
 * - 30 Referencias
 * - 20 Reportes
 * - 10 Bloqueos
 */

const bcrypt = require('bcrypt');
const db = require('./src/config/db');

// ========================================
// CONFIGURACIÓN DE ADMINS
// ========================================

const ADMINS = [
  {
    email: 'yenglee2006@gmail.com',
    name: 'Yeng Lee',
    password: 'Admin2024!Yeng'  // Contraseña segura
  },
  {
    email: 'joelantoniopool@gmail.com',
    name: 'Joel Antonio Pool',
    password: 'Admin2024!Joel'  // Contraseña segura
  },
  {
    email: 'juanduarte2317@gmail.com',
    name: 'Juan Duarte',
    password: 'Admin2024!Juan'  // Contraseña segura
  }
];

// ========================================
// DATOS DE EJEMPLO
// ========================================

const NOMBRES = [
  'Carlos', 'María', 'José', 'Ana', 'Luis', 'Carmen', 'Pedro', 'Laura',
  'Miguel', 'Isabel', 'Antonio', 'Rosa', 'Francisco', 'Teresa', 'Manuel',
  'Patricia', 'Javier', 'Lucía', 'David', 'Elena', 'Sergio', 'Marta',
  'Daniel', 'Cristina', 'Alejandro', 'Beatriz', 'Fernando', 'Silvia',
  'Roberto', 'Pilar', 'Jorge', 'Raquel', 'Alberto', 'Mónica', 'Ángel',
  'Natalia', 'Raúl', 'Sandra', 'Pablo', 'Verónica', 'Adrián', 'Julia',
  'Rubén', 'Alicia', 'Iván', 'Eva', 'Óscar', 'Nuria', 'Víctor', 'Diana'
];

const APELLIDOS = [
  'García', 'Rodríguez', 'Martínez', 'López', 'González', 'Pérez', 'Sánchez',
  'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Cruz', 'Morales',
  'Reyes', 'Jiménez', 'Hernández', 'Ruiz', 'Mendoza', 'Castillo', 'Ortiz',
  'Vargas', 'Romero', 'Álvarez', 'Castro', 'Silva', 'Ramos', 'Vega', 'Medina'
];

const INSTRUMENTOS = [
  'Guitarra Eléctrica', 'Guitarra Acústica', 'Bajo Eléctrico', 'Batería',
  'Piano', 'Teclado', 'Violín', 'Saxofón', 'Trompeta', 'Flauta',
  'Clarinete', 'Trombón', 'Cello', 'Contrabajo', 'Ukulele',
  'Mandolina', 'Banjo', 'Armónica', 'Acordeón', 'Percusión',
  'Voz (Soprano)', 'Voz (Alto)', 'Voz (Tenor)', 'Voz (Bajo)',
  'DJ/Productor', 'Sintetizador', 'Theremin', 'Cajón', 'Bongos', 'Congas'
];

const GENEROS = [
  'Rock', 'Pop', 'Jazz', 'Blues', 'Metal', 'Punk', 'Reggae', 'Ska',
  'Funk', 'Soul', 'R&B', 'Hip Hop', 'Rap', 'Electronic', 'House',
  'Techno', 'Trance', 'Dubstep', 'Classical', 'Opera'
];

const CIUDADES = [
  'Ciudad de México', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana',
  'León', 'Juárez', 'Zapopan', 'Mérida', 'Cancún', 'Querétaro',
  'Aguascalientes', 'Toluca', 'Morelia', 'Hermosillo', 'Saltillo',
  'Mexicali', 'Culiacán', 'Chihuahua', 'Veracruz'
];

const NIVELES = ['Principiante', 'Intermedio', 'Avanzado', 'Profesional'];

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const HORARIOS = ['Mañana', 'Tarde', 'Noche'];

// ========================================
// FUNCIONES AUXILIARES
// ========================================

const randomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomElements = (arr, count) => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const randomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const generateEmail = (nombre, apellido) => {
  return `${nombre.toLowerCase()}.${apellido.toLowerCase()}@jamconnect.test`;
};

// ========================================
// FUNCIONES DE SEED
// ========================================

async function seedAdmins() {
  console.log('\n📋 Creando administradores...');
  
  for (const admin of ADMINS) {
    try {
      const hashedPassword = await bcrypt.hash(admin.password, 10);
      
      const [result] = await db.execute(
        `INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin, fecha_registro)
         VALUES (?, ?, ?, TRUE, NOW())`,
        [admin.email, hashedPassword, admin.name]
      );
      
      console.log(`✅ Admin creado: ${admin.email}`);
      console.log(`   Contraseña: ${admin.password}`);
      console.log(`   ID: ${result.insertId}`);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        console.log(`⚠️  Admin ya existe: ${admin.email}`);
      } else {
        console.error(`❌ Error creando admin ${admin.email}:`, error.message);
      }
    }
  }
}

async function seedUsuarios(count = 50) {
  console.log(`\n👥 Creando ${count} usuarios regulares...`);
  const usuarios = [];
  
  for (let i = 0; i < count; i++) {
    const nombre = randomElement(NOMBRES);
    const apellido = randomElement(APELLIDOS);
    const email = generateEmail(nombre, apellido) + i; // Agregar número para evitar duplicados
    const password = await bcrypt.hash('Usuario123!', 10);
    
    try {
      const [result] = await db.execute(
        `INSERT INTO Usuarios (correo_electronico, contraseña, nombre_completo, es_admin, fecha_registro, estado_cuenta)
         VALUES (?, ?, ?, FALSE, ?, 'activo')`,
        [email, password, `${nombre} ${apellido}`, randomDate(new Date(2023, 0, 1), new Date())]
      );
      
      usuarios.push(result.insertId);
      
      if ((i + 1) % 10 === 0) {
        console.log(`   Creados ${i + 1}/${count} usuarios...`);
      }
    } catch (error) {
      console.error(`❌ Error creando usuario ${i + 1}:`, error.message);
    }
  }
  
  console.log(`✅ ${usuarios.length} usuarios creados`);
  return usuarios;
}

async function seedPerfiles(usuarioIds) {
  console.log(`\n🎸 Creando perfiles para ${usuarioIds.length} usuarios...`);
  
  for (let i = 0; i < usuarioIds.length; i++) {
    const userId = usuarioIds[i];
    const biografia = `Músico apasionado con ${Math.floor(Math.random() * 20) + 1} años de experiencia. Me encanta colaborar en proyectos musicales.`;
    const ciudad = randomElement(CIUDADES);
    const nivel = randomElement(NIVELES);
    const disponibilidad = randomElements(DIAS, Math.floor(Math.random() * 4) + 2).join(',');
    const horarios = randomElements(HORARIOS, Math.floor(Math.random() * 2) + 1).join(',');
    
    try {
      await db.execute(
        `INSERT INTO Perfiles (id_usuario, biografia, ciudad, nivel_experiencia, disponibilidad, horarios_disponibles, estado_disponibilidad)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, biografia, ciudad, nivel, disponibilidad, horarios, randomElement(['Buscando colaboración', 'No disponible', 'Disponible para proyectos'])]
      );
      
      if ((i + 1) % 10 === 0) {
        console.log(`   Creados ${i + 1}/${usuarioIds.length} perfiles...`);
      }
    } catch (error) {
      console.error(`❌ Error creando perfil para usuario ${userId}:`, error.message);
    }
  }
  
  console.log(`✅ Perfiles creados`);
}

async function seedInstrumentos() {
  console.log(`\n🎹 Creando ${INSTRUMENTOS.length} instrumentos...`);
  
  for (const instrumento of INSTRUMENTOS) {
    try {
      await db.execute(
        `INSERT INTO Instrumentos (nombre_instrumento, descripcion)
         VALUES (?, ?)`,
        [instrumento, `Instrumento musical: ${instrumento}`]
      );
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') {
        console.error(`❌ Error creando instrumento ${instrumento}:`, error.message);
      }
    }
  }
  
  console.log(`✅ Instrumentos creados`);
}

async function seedGeneros() {
  console.log(`\n🎵 Creando ${GENEROS.length} géneros...`);
  
  for (const genero of GENEROS) {
    try {
      await db.execute(
        `INSERT INTO Generos (nombre_genero, descripcion)
         VALUES (?, ?)`,
        [genero, `Género musical: ${genero}`]
      );
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') {
        console.error(`❌ Error creando género ${genero}:`, error.message);
      }
    }
  }
  
  console.log(`✅ Géneros creados`);
}

async function seedEventos(usuarioIds, count = 40) {
  console.log(`\n📅 Creando ${count} eventos...`);
  
  const tiposEvento = ['Jam Session', 'Concierto', 'Ensayo', 'Grabación', 'Audición', 'Workshop'];
  
  for (let i = 0; i < count; i++) {
    const creadorId = randomElement(usuarioIds);
    const tipo = randomElement(tiposEvento);
    const ciudad = randomElement(CIUDADES);
    const fechaEvento = randomDate(new Date(), new Date(2025, 11, 31));
    
    try {
      await db.execute(
        `INSERT INTO Eventos (id_creador, nombre_evento, descripcion, fecha_evento, ubicacion, tipo_evento)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          creadorId,
          `${tipo} en ${ciudad}`,
          `Evento de música en ${ciudad}. ¡Todos bienvenidos!`,
          fechaEvento,
          ciudad,
          tipo
        ]
      );
      
      if ((i + 1) % 10 === 0) {
        console.log(`   Creados ${i + 1}/${count} eventos...`);
      }
    } catch (error) {
      console.error(`❌ Error creando evento ${i + 1}:`, error.message);
    }
  }
  
  console.log(`✅ Eventos creados`);
}

async function seedMensajes(usuarioIds, count = 50) {
  console.log(`\n💬 Creando ${count} mensajes...`);
  
  const mensajesEjemplo = [
    '¡Hola! Me gustaría colaborar contigo en un proyecto.',
    '¿Estás disponible para un ensayo este fin de semana?',
    'Me encantó tu perfil. ¿Quieres formar una banda?',
    '¿Tienes experiencia tocando jazz?',
    'Estoy organizando un concierto, ¿te interesa participar?',
    '¡Excelente trabajo en el último evento!',
    '¿Podrías recomendarme un buen profesor de guitarra?',
    'Me gustaría invitarte a una jam session.',
    '¿Qué opinas de grabar un demo juntos?',
    'Tu estilo musical es increíble. ¡Conectemos!'
  ];
  
  for (let i = 0; i < count; i++) {
    const remitenteId = randomElement(usuarioIds);
    let destinatarioId = randomElement(usuarioIds);
    
    // Asegurar que remitente y destinatario sean diferentes
    while (destinatarioId === remitenteId) {
      destinatarioId = randomElement(usuarioIds);
    }
    
    try {
      await db.execute(
        `INSERT INTO Mensajes (id_remitente, id_destinatario, contenido, fecha_envio, leido)
         VALUES (?, ?, ?, ?, ?)`,
        [
          remitenteId,
          destinatarioId,
          randomElement(mensajesEjemplo),
          randomDate(new Date(2024, 0, 1), new Date()),
          Math.random() > 0.5
        ]
      );
      
      if ((i + 1) % 10 === 0) {
        console.log(`   Creados ${i + 1}/${count} mensajes...`);
      }
    } catch (error) {
      console.error(`❌ Error creando mensaje ${i + 1}:`, error.message);
    }
  }
  
  console.log(`✅ Mensajes creados`);
}

async function seedReferencias(usuarioIds, count = 30) {
  console.log(`\n⭐ Creando ${count} referencias...`);
  
  const comentarios = [
    'Excelente músico, muy profesional y puntual.',
    'Gran experiencia trabajando juntos. ¡Altamente recomendado!',
    'Talento increíble y muy fácil de trabajar.',
    'Colaboración exitosa. Definitivamente trabajaría de nuevo.',
    'Músico dedicado con gran pasión por la música.',
    'Muy creativo y con excelentes ideas musicales.',
    'Profesional y comprometido con cada proyecto.',
    'Gran persona y mejor músico. ¡5 estrellas!',
    'Experiencia positiva en todos los aspectos.',
    'Recomiendo ampliamente. Excelente trabajo en equipo.'
  ];
  
  for (let i = 0; i < count; i++) {
    const evaluadorId = randomElement(usuarioIds);
    let evaluadoId = randomElement(usuarioIds);
    
    while (evaluadoId === evaluadorId) {
      evaluadoId = randomElement(usuarioIds);
    }
    
    try {
      await db.execute(
        `INSERT INTO Referencias (id_evaluador, id_evaluado, calificacion, comentario, fecha_referencia)
         VALUES (?, ?, ?, ?, ?)`,
        [
          evaluadorId,
          evaluadoId,
          Math.floor(Math.random() * 2) + 4, // Calificación entre 4 y 5
          randomElement(comentarios),
          randomDate(new Date(2024, 0, 1), new Date())
        ]
      );
      
      if ((i + 1) % 10 === 0) {
        console.log(`   Creadas ${i + 1}/${count} referencias...`);
      }
    } catch (error) {
      console.error(`❌ Error creando referencia ${i + 1}:`, error.message);
    }
  }
  
  console.log(`✅ Referencias creadas`);
}

async function seedReportes(usuarioIds, count = 20) {
  console.log(`\n🚩 Creando ${count} reportes...`);
  
  const motivos = [
    'Contenido inapropiado',
    'Spam o publicidad no deseada',
    'Acoso o comportamiento abusivo',
    'Información falsa en el perfil',
    'Suplantación de identidad',
    'Contenido ofensivo'
  ];
  
  for (let i = 0; i < count; i++) {
    const reportadorId = randomElement(usuarioIds);
    let reportadoId = randomElement(usuarioIds);
    
    while (reportadoId === reportadorId) {
      reportadoId = randomElement(usuarioIds);
    }
    
    try {
      await db.execute(
        `INSERT INTO Reportes (id_reportador, id_reportado, motivo, descripcion, fecha_reporte, estado)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          reportadorId,
          reportadoId,
          randomElement(motivos),
          'Descripción detallada del reporte.',
          randomDate(new Date(2024, 0, 1), new Date()),
          randomElement(['pendiente', 'en_revision', 'resuelto'])
        ]
      );
      
      if ((i + 1) % 10 === 0) {
        console.log(`   Creados ${i + 1}/${count} reportes...`);
      }
    } catch (error) {
      console.error(`❌ Error creando reporte ${i + 1}:`, error.message);
    }
  }
  
  console.log(`✅ Reportes creados`);
}

async function seedBloqueos(usuarioIds, count = 10) {
  console.log(`\n🚫 Creando ${count} bloqueos...`);
  
  for (let i = 0; i < count; i++) {
    const bloqueadorId = randomElement(usuarioIds);
    let bloqueadoId = randomElement(usuarioIds);
    
    while (bloqueadoId === bloqueadorId) {
      bloqueadoId = randomElement(usuarioIds);
    }
    
    try {
      await db.execute(
        `INSERT INTO Bloqueos (id_bloqueador, id_bloqueado, fecha_bloqueo)
         VALUES (?, ?, ?)`,
        [bloqueadorId, bloqueadoId, randomDate(new Date(2024, 0, 1), new Date())]
      );
      
      if ((i + 1) % 5 === 0) {
        console.log(`   Creados ${i + 1}/${count} bloqueos...`);
      }
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') {
        console.error(`❌ Error creando bloqueo ${i + 1}:`, error.message);
      }
    }
  }
  
  console.log(`✅ Bloqueos creados`);
}

async function seedConfiguraciones(usuarioIds) {
  console.log(`\n⚙️  Creando configuraciones para ${usuarioIds.length} usuarios...`);
  
  for (let i = 0; i < usuarioIds.length; i++) {
    const userId = usuarioIds[i];
    
    try {
      await db.execute(
        `INSERT INTO Configuraciones (
          id_usuario, notif_email, notif_push, notif_mensajes, notif_eventos,
          perfil_visible, mostrar_email, permitir_mensajes,
          idioma, tema, zona_horaria
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          Math.random() > 0.3, // 70% activan email
          Math.random() > 0.2, // 80% activan push
          Math.random() > 0.1, // 90% activan mensajes
          Math.random() > 0.4, // 60% activan eventos
          Math.random() > 0.2, // 80% perfil visible
          Math.random() > 0.5, // 50% muestran email
          Math.random() > 0.1, // 90% permiten mensajes
          'es',
          randomElement(['claro', 'oscuro']),
          'America/Mexico_City'
        ]
      );
      
      if ((i + 1) % 10 === 0) {
        console.log(`   Creadas ${i + 1}/${usuarioIds.length} configuraciones...`);
      }
    } catch (error) {
      console.error(`❌ Error creando configuración para usuario ${userId}:`, error.message);
    }
  }
  
  console.log(`✅ Configuraciones creadas`);
}

async function seedPagos(usuarioIds, count = 20) {
  console.log(`\n💳 Creando ${count} pagos...`);
  
  const metodos = ['paypal', 'mercadopago', 'tarjeta', 'transferencia'];
  const estados = ['pendiente', 'completado', 'fallido', 'cancelado'];
  
  for (let i = 0; i < count; i++) {
    const userId = randomElement(usuarioIds);
    const monto = (Math.random() * 500 + 50).toFixed(2); // Entre 50 y 550
    const metodo = randomElement(metodos);
    const estado = randomElement(estados);
    
    try {
      await db.execute(
        `INSERT INTO Pagos (
          id_usuario, monto, metodo_pago, estado,
          id_transaccion_externa, fecha_pago
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          userId,
          monto,
          metodo,
          estado,
          `TXN-${Date.now()}-${i}`,
          randomDate(new Date(2024, 0, 1), new Date())
        ]
      );
      
      if ((i + 1) % 5 === 0) {
        console.log(`   Creados ${i + 1}/${count} pagos...`);
      }
    } catch (error) {
      console.error(`❌ Error creando pago ${i + 1}:`, error.message);
    }
  }
  
  console.log(`✅ Pagos creados`);
}

// ========================================
// FUNCIÓN PRINCIPAL
// ========================================

async function seedDatabase() {
  console.log('🌱 Iniciando seed de base de datos...');
  console.log('=====================================\n');
  
  try {
    // 1. Crear administradores (3)
    await seedAdmins();
    
    // 2. Crear usuarios regulares (50)
    const usuarioIds = await seedUsuarios(50);
    
    // 3. Crear perfiles para usuarios (50)
    await seedPerfiles(usuarioIds);
    
    // 4. Crear catálogos
    await seedInstrumentos(); // 30
    await seedGeneros(); // 20
    
    // 5. Crear configuraciones (50)
    await seedConfiguraciones(usuarioIds);
    
    // 6. Crear contenido
    await seedEventos(usuarioIds, 40); // 40
    await seedMensajes(usuarioIds, 50); // 50
    await seedReferencias(usuarioIds, 30); // 30
    await seedReportes(usuarioIds, 20); // 20
    await seedBloqueos(usuarioIds, 10); // 10
    await seedPagos(usuarioIds, 20); // 20
    
    console.log('\n=====================================');
    console.log('✅ Seed completado exitosamente!');
    console.log('\n📊 Resumen:');
    console.log('   - 3 Administradores');
    console.log('   - 50 Usuarios regulares');
    console.log('   - 50 Perfiles');
    console.log('   - 30 Instrumentos');
    console.log('   - 20 Géneros');
    console.log('   - 50 Configuraciones');
    console.log('   - 40 Eventos');
    console.log('   - 50 Mensajes');
    console.log('   - 30 Referencias');
    console.log('   - 20 Reportes');
    console.log('   - 10 Bloqueos');
    console.log('   - 20 Pagos');
    console.log('   ─────────────');
    console.log('   TOTAL: ~373 registros');
    
    console.log('\n🔐 Credenciales de Administradores:');
    ADMINS.forEach(admin => {
      console.log(`\n   Email: ${admin.email}`);
      console.log(`   Password: ${admin.password}`);
    });
    
  } catch (error) {
    console.error('\n❌ Error durante el seed:', error);
  } finally {
    await db.end();
    console.log('\n👋 Conexión cerrada');
    process.exit();
  }
}

// Ejecutar seed
seedDatabase();
