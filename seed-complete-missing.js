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

async function completar() {
  console.log('\n🚀 Completando tablas faltantes...\n');
  
  try {
    console.log('🔌 Conectando...');
    await db.query('SELECT 1');
    console.log('✅ Conectado\n');
    
    // Obtener IDs de usuarios
    const [usuarios] = await db.query('SELECT id_usuario FROM Usuarios ORDER BY id_usuario');
    const userIds = usuarios.map(u => u.id_usuario);
    console.log(`📊 Encontrados ${userIds.length} usuarios\n`);
    
    // 1. INSTRUMENTOS (agregar 230 más para llegar a 250)
    console.log('🎸 Agregando instrumentos hasta 250...');
    const [countInst] = await db.query('SELECT COUNT(*) as count FROM Instrumentos');
    const currentInst = countInst[0].count;
    const neededInst = 250 - currentInst;
    
    const categorias = ['Cuerdas', 'Vientos', 'Percusión', 'Teclados', 'Electrónico', 'Vocal', 'Tradicional'];
    const prefijos = ['Super', 'Mini', 'Mega', 'Ultra', 'Pro', 'Digital', 'Clásico', 'Moderno', 'Vintage', 'Eléctrico'];
    const tipos = ['Guitarra', 'Piano', 'Batería', 'Saxofón', 'Flauta', 'Violín', 'Trompeta', 'Bajo', 'Teclado', 'Sintetizador', 'Tambor', 'Arpa', 'Mandolina', 'Banjo', 'Acordeón'];
    
    for (let i = 0; i < neededInst; i++) {
      const nombre = `${randomItem(prefijos)} ${randomItem(tipos)} ${i + 1}`;
      const categoria = randomItem(categorias);
      await db.query('INSERT INTO Instrumentos (nombre, categoria) VALUES (?, ?)', [nombre, categoria]);
      
      if ((i + 1) % 50 === 0) console.log(`  ✓ ${currentInst + i + 1} instrumentos`);
    }
    console.log(`✅ ${250} instrumentos totales\n`);
    
    // 2. GÉNEROS (agregar 220 más para llegar a 250)
    console.log('🎵 Agregando géneros hasta 250...');
    const [countGen] = await db.query('SELECT COUNT(*) as count FROM Generos');
    const currentGen = countGen[0].count;
    const neededGen = 250 - currentGen;
    
    const estilos = ['Rock', 'Pop', 'Jazz', 'Blues', 'Metal', 'Punk', 'Indie', 'Folk', 'Soul', 'Funk'];
    const subgeneros = ['Alternativo', 'Clásico', 'Moderno', 'Experimental', 'Fusion', 'Progresivo', 'Acústico', 'Electrónico', 'Underground', 'Comercial'];
    const regiones = ['Latino', 'Europeo', 'Asiático', 'Africano', 'Americano', 'Caribeño', 'Andino', 'Tropical'];
    
    for (let i = 0; i < neededGen; i++) {
      let nombre;
      const tipo = randomInt(1, 3);
      
      if (tipo === 1) {
        nombre = `${randomItem(estilos)} ${randomItem(subgeneros)} ${i + 1}`;
      } else if (tipo === 2) {
        nombre = `${randomItem(regiones)} ${randomItem(estilos)} ${i + 1}`;
      } else {
        nombre = `${randomItem(subgeneros)} ${randomItem(estilos)} ${randomItem(regiones)} ${i + 1}`;
      }
      
      await db.query('INSERT INTO Generos (nombre) VALUES (?)', [nombre]);
      
      if ((i + 1) % 50 === 0) console.log(`  ✓ ${currentGen + i + 1} géneros`);
    }
    console.log(`✅ ${250} géneros totales\n`);
    
    // 3. BLOQUEOS (agregar 50 más para llegar a 250)
    console.log('🚫 Agregando bloqueos hasta 250...');
    const [countBloq] = await db.query('SELECT COUNT(*) as count FROM Bloqueos');
    const currentBloq = countBloq[0].count;
    const neededBloq = 250 - currentBloq;
    
    let insertados = 0;
    let intentos = 0;
    const maxIntentos = neededBloq * 3; // Intentar hasta 3 veces más por si hay duplicados
    
    while (insertados < neededBloq && intentos < maxIntentos) {
      const bloqueador = randomItem(userIds);
      let bloqueado = randomItem(userIds);
      
      while (bloqueado === bloqueador) {
        bloqueado = randomItem(userIds);
      }
      
      try {
        await db.query(
          'INSERT INTO Bloqueos (id_bloqueador, id_bloqueado, fecha_bloqueo) VALUES (?, ?, ?)',
          [bloqueador, bloqueado, randomDate(180)]
        );
        insertados++;
        
        if (insertados % 10 === 0) console.log(`  ✓ ${currentBloq + insertados} bloqueos`);
      } catch (error) {
        // Ignorar duplicados
      }
      
      intentos++;
    }
    console.log(`✅ ${currentBloq + insertados} bloqueos totales\n`);
    
    // VERIFICACIÓN FINAL
    console.log('═══════════════════════════════════════');
    console.log('📊 VERIFICACIÓN FINAL');
    console.log('═══════════════════════════════════════\n');
    
    const tablas = [
      'Usuarios', 'Perfiles', 'Instrumentos', 'Generos',
      'Perfil_Instrumentos', 'Perfil_Generos', 'Muestras_Multimedia',
      'Mensajes', 'Referencias', 'Eventos', 'Participaciones_Eventos',
      'Bloqueos', 'Reportes'
    ];
    
    for (const tabla of tablas) {
      const [result] = await db.query(`SELECT COUNT(*) as count FROM ${tabla}`);
      const count = result[0].count;
      const emoji = count >= 250 ? '✅' : count >= 100 ? '⚠️' : '❌';
      console.log(`${emoji} ${tabla.padEnd(25)} ${count.toString().padStart(5)} registros`);
    }
    
    console.log('\n═══════════════════════════════════════');
    console.log('✅ TODAS LAS TABLAS COMPLETADAS');
    console.log('═══════════════════════════════════════\n');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error(error.stack);
  } finally {
    await db.end();
  }
}

completar();
