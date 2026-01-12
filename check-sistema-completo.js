require('dotenv').config();
const db = require('./src/config/db');

async function checkSistemaCompleto() {
  console.log('🔍 VERIFICACIÓN COMPLETA DEL SISTEMA JAMCONNECT\n');
  console.log('='.repeat(70));

  try {
    // 1. USUARIOS
    console.log('\n📊 1. USUARIOS');
    console.log('-'.repeat(70));
    
    const [usuarios] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN es_admin = TRUE THEN 1 ELSE 0 END) as admins,
        SUM(CASE WHEN es_admin = FALSE THEN 1 ELSE 0 END) as regulares,
        SUM(CASE WHEN estado_cuenta = 'activo' THEN 1 ELSE 0 END) as activos,
        SUM(CASE WHEN estado_cuenta = 'suspendido' THEN 1 ELSE 0 END) as suspendidos
      FROM Usuarios
    `);
    
    console.log(`Total de usuarios: ${usuarios[0].total}`);
    console.log(`├─ Administradores: ${usuarios[0].admins}`);
    console.log(`├─ Regulares: ${usuarios[0].regulares}`);
    console.log(`├─ Activos: ${usuarios[0].activos}`);
    console.log(`└─ Suspendidos: ${usuarios[0].suspendidos}`);

    // 2. PERFILES
    console.log('\n📝 2. PERFILES');
    console.log('-'.repeat(70));
    
    const [perfiles] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN visibilidad = 'publico' THEN 1 ELSE 0 END) as publicos,
        SUM(CASE WHEN visibilidad = 'privado' THEN 1 ELSE 0 END) as privados,
        SUM(CASE WHEN visibilidad = 'solo_contactos' THEN 1 ELSE 0 END) as solo_contactos
      FROM Perfiles
    `);
    
    console.log(`Total de perfiles: ${perfiles[0].total}`);
    console.log(`├─ Públicos: ${perfiles[0].publicos}`);
    console.log(`├─ Privados: ${perfiles[0].privados}`);
    console.log(`└─ Solo contactos: ${perfiles[0].solo_contactos}`);

    // Verificar usuarios sin perfil
    const [sinPerfil] = await db.execute(`
      SELECT COUNT(*) as total
      FROM Usuarios u
      LEFT JOIN Perfiles p ON u.id_usuario = p.id_usuario
      WHERE p.id_perfil IS NULL AND u.estado_cuenta = 'activo'
    `);
    
    if (sinPerfil[0].total > 0) {
      console.log(`⚠️  Usuarios sin perfil: ${sinPerfil[0].total}`);
    } else {
      console.log('✅ Todos los usuarios tienen perfil');
    }

    // 3. CONFIGURACIONES
    console.log('\n⚙️  3. CONFIGURACIONES');
    console.log('-'.repeat(70));
    
    const [configs] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN tema = 'claro' THEN 1 ELSE 0 END) as tema_claro,
        SUM(CASE WHEN tema = 'oscuro' THEN 1 ELSE 0 END) as tema_oscuro,
        SUM(CASE WHEN tema = 'auto' THEN 1 ELSE 0 END) as tema_auto
      FROM Configuraciones
    `);
    
    console.log(`Total de configuraciones: ${configs[0].total}`);
    console.log(`├─ Tema claro: ${configs[0].tema_claro}`);
    console.log(`├─ Tema oscuro: ${configs[0].tema_oscuro}`);
    console.log(`└─ Tema auto: ${configs[0].tema_auto}`);

    // Verificar usuarios sin configuración
    const [sinConfig] = await db.execute(`
      SELECT COUNT(*) as total
      FROM Usuarios u
      LEFT JOIN Configuraciones c ON u.id_usuario = c.id_usuario
      WHERE c.id_configuracion IS NULL AND u.estado_cuenta = 'activo'
    `);
    
    if (sinConfig[0].total > 0) {
      console.log(`⚠️  Usuarios sin configuración: ${sinConfig[0].total}`);
    } else {
      console.log('✅ Todos los usuarios tienen configuración');
    }

    // 4. INSTRUMENTOS Y GÉNEROS
    console.log('\n🎸 4. INSTRUMENTOS Y GÉNEROS');
    console.log('-'.repeat(70));
    
    const [instrumentos] = await db.execute('SELECT COUNT(*) as total FROM Instrumentos');
    const [generos] = await db.execute('SELECT COUNT(*) as total FROM Generos');
    const [perfilInstrumentos] = await db.execute('SELECT COUNT(*) as total FROM Perfil_Instrumentos');
    const [perfilGeneros] = await db.execute('SELECT COUNT(*) as total FROM Perfil_Generos');
    
    console.log(`Instrumentos disponibles: ${instrumentos[0].total}`);
    console.log(`Géneros disponibles: ${generos[0].total}`);
    console.log(`Relaciones perfil-instrumento: ${perfilInstrumentos[0].total}`);
    console.log(`Relaciones perfil-género: ${perfilGeneros[0].total}`);

    // Promedio de instrumentos por perfil
    const [avgInstrumentos] = await db.execute(`
      SELECT AVG(cnt) as promedio
      FROM (
        SELECT COUNT(*) as cnt
        FROM Perfil_Instrumentos
        GROUP BY id_perfil
      ) as subquery
    `);
    
    console.log(`Promedio de instrumentos por perfil: ${parseFloat(avgInstrumentos[0].promedio).toFixed(2)}`);

    // 5. MUESTRAS MULTIMEDIA
    console.log('\n🎬 5. MUESTRAS MULTIMEDIA');
    console.log('-'.repeat(70));
    
    const [muestras] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN tipo = 'audio' THEN 1 ELSE 0 END) as audios,
        SUM(CASE WHEN tipo = 'video' THEN 1 ELSE 0 END) as videos
      FROM Muestras_Multimedia
    `);
    
    console.log(`Total de muestras: ${muestras[0].total}`);
    console.log(`├─ Audios: ${muestras[0].audios}`);
    console.log(`└─ Videos: ${muestras[0].videos}`);

    // 6. MENSAJES
    console.log('\n💬 6. MENSAJES');
    console.log('-'.repeat(70));
    
    const [mensajes] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN estado_lectura = TRUE THEN 1 ELSE 0 END) as leidos,
        SUM(CASE WHEN estado_lectura = FALSE THEN 1 ELSE 0 END) as no_leidos,
        SUM(CASE WHEN tipo = 'texto' THEN 1 ELSE 0 END) as texto,
        SUM(CASE WHEN tipo = 'imagen' THEN 1 ELSE 0 END) as imagen
      FROM Mensajes
    `);
    
    console.log(`Total de mensajes: ${mensajes[0].total}`);
    console.log(`├─ Leídos: ${mensajes[0].leidos}`);
    console.log(`├─ No leídos: ${mensajes[0].no_leidos}`);
    console.log(`├─ Texto: ${mensajes[0].texto}`);
    console.log(`└─ Imagen: ${mensajes[0].imagen}`);

    // Conversaciones únicas
    const [conversaciones] = await db.execute(`
      SELECT COUNT(DISTINCT CONCAT(
        LEAST(id_remitente, id_destinatario), 
        '-', 
        GREATEST(id_remitente, id_destinatario)
      )) as total
      FROM Mensajes
    `);
    
    console.log(`Conversaciones únicas: ${conversaciones[0].total}`);

    // 7. EVENTOS
    console.log('\n📅 7. EVENTOS');
    console.log('-'.repeat(70));
    
    const [eventos] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN fecha_evento > NOW() THEN 1 ELSE 0 END) as futuros,
        SUM(CASE WHEN fecha_evento <= NOW() THEN 1 ELSE 0 END) as pasados
      FROM Eventos
    `);
    
    const [participaciones] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN estado_participacion = 'confirmado' THEN 1 ELSE 0 END) as confirmados,
        SUM(CASE WHEN estado_participacion = 'interesado' THEN 1 ELSE 0 END) as interesados
      FROM Participaciones_Eventos
    `);
    
    console.log(`Total de eventos: ${eventos[0].total}`);
    console.log(`├─ Futuros: ${eventos[0].futuros}`);
    console.log(`└─ Pasados: ${eventos[0].pasados}`);
    console.log(`Participaciones: ${participaciones[0].total}`);
    console.log(`├─ Confirmados: ${participaciones[0].confirmados}`);
    console.log(`└─ Interesados: ${participaciones[0].interesados}`);

    // 8. REFERENCIAS
    console.log('\n⭐ 8. REFERENCIAS');
    console.log('-'.repeat(70));
    
    const [referencias] = await db.execute(`
      SELECT 
        COUNT(*) as total,
        AVG(calificacion) as promedio,
        MIN(calificacion) as minima,
        MAX(calificacion) as maxima
      FROM Referencias
    `);
    
    console.log(`Total de referencias: ${referencias[0].total}`);
    console.log(`├─ Calificación promedio: ${parseFloat(referencias[0].promedio).toFixed(2)}`);
    console.log(`├─ Calificación mínima: ${referencias[0].minima}`);
    console.log(`└─ Calificación máxima: ${referencias[0].maxima}`);

    // 9. BLOQUEOS Y REPORTES
    console.log('\n🚫 9. BLOQUEOS Y REPORTES');
    console.log('-'.repeat(70));
    
    const [bloqueos] = await db.execute('SELECT COUNT(*) as total FROM Bloqueos');
    const [reportes] = await db.execute('SELECT COUNT(*) as total FROM Reportes');
    
    console.log(`Total de bloqueos: ${bloqueos[0].total}`);
    console.log(`Total de reportes: ${reportes[0].total}`);

    // 10. INTEGRIDAD DE DATOS
    console.log('\n🔍 10. INTEGRIDAD DE DATOS');
    console.log('-'.repeat(70));
    
    // Verificar perfiles huérfanos
    const [perfilesHuerfanos] = await db.execute(`
      SELECT COUNT(*) as total
      FROM Perfiles p
      LEFT JOIN Usuarios u ON p.id_usuario = u.id_usuario
      WHERE u.id_usuario IS NULL
    `);
    
    // Verificar configuraciones huérfanas
    const [configsHuerfanas] = await db.execute(`
      SELECT COUNT(*) as total
      FROM Configuraciones c
      LEFT JOIN Usuarios u ON c.id_usuario = u.id_usuario
      WHERE u.id_usuario IS NULL
    `);
    
    // Verificar mensajes de usuarios eliminados
    const [mensajesHuerfanos] = await db.execute(`
      SELECT COUNT(*) as total
      FROM Mensajes m
      LEFT JOIN Usuarios u1 ON m.id_remitente = u1.id_usuario
      LEFT JOIN Usuarios u2 ON m.id_destinatario = u2.id_usuario
      WHERE u1.id_usuario IS NULL OR u2.id_usuario IS NULL
    `);

    let integridadOK = true;
    
    if (perfilesHuerfanos[0].total > 0) {
      console.log(`❌ Perfiles huérfanos: ${perfilesHuerfanos[0].total}`);
      integridadOK = false;
    } else {
      console.log('✅ No hay perfiles huérfanos');
    }
    
    if (configsHuerfanas[0].total > 0) {
      console.log(`❌ Configuraciones huérfanas: ${configsHuerfanas[0].total}`);
      integridadOK = false;
    } else {
      console.log('✅ No hay configuraciones huérfanas');
    }
    
    if (mensajesHuerfanos[0].total > 0) {
      console.log(`❌ Mensajes huérfanos: ${mensajesHuerfanos[0].total}`);
      integridadOK = false;
    } else {
      console.log('✅ No hay mensajes huérfanos');
    }

    // 11. RESUMEN FINAL
    console.log('\n' + '='.repeat(70));
    console.log('📊 RESUMEN FINAL');
    console.log('='.repeat(70));
    
    const totalRegistros = 
      usuarios[0].total + 
      perfiles[0].total + 
      configs[0].total + 
      instrumentos[0].total + 
      generos[0].total + 
      perfilInstrumentos[0].total + 
      perfilGeneros[0].total + 
      muestras[0].total + 
      mensajes[0].total + 
      eventos[0].total + 
      participaciones[0].total + 
      referencias[0].total + 
      bloqueos[0].total + 
      reportes[0].total;
    
    console.log(`\nTotal de registros en el sistema: ${totalRegistros.toLocaleString()}`);
    console.log(`\nEstado de integridad: ${integridadOK ? '✅ PERFECTO' : '⚠️  REQUIERE ATENCIÓN'}`);
    
    // Verificaciones críticas
    const verificaciones = [
      { nombre: 'Usuarios con perfil', ok: sinPerfil[0].total === 0 },
      { nombre: 'Usuarios con configuración', ok: sinConfig[0].total === 0 },
      { nombre: 'Integridad referencial', ok: integridadOK },
      { nombre: 'Datos de prueba cargados', ok: usuarios[0].total > 0 }
    ];
    
    console.log('\n✅ Verificaciones críticas:');
    verificaciones.forEach(v => {
      console.log(`${v.ok ? '✅' : '❌'} ${v.nombre}`);
    });

    const todasOK = verificaciones.every(v => v.ok);
    
    console.log('\n' + '='.repeat(70));
    if (todasOK) {
      console.log('🎉 SISTEMA COMPLETAMENTE FUNCIONAL Y SALUDABLE');
    } else {
      console.log('⚠️  SISTEMA REQUIERE ATENCIÓN EN ALGUNAS ÁREAS');
    }
    console.log('='.repeat(70));

  } catch (error) {
    console.error('\n❌ Error durante la verificación:', error.message);
    console.error(error);
  } finally {
    process.exit(0);
  }
}

checkSistemaCompleto();
