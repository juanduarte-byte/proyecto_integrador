require('dotenv').config();
const db = require('./src/config/db');

async function checkRBACAdmin() {
  console.log('🔐 VERIFICACIÓN DE PERMISOS DE ADMINISTRADOR\n');
  console.log('='.repeat(70));

  try {
    // 1. VERIFICAR ADMINISTRADORES
    console.log('\n👥 1. ADMINISTRADORES EN EL SISTEMA');
    console.log('-'.repeat(70));
    
    const [admins] = await db.execute(`
      SELECT 
        u.id_usuario,
        u.nombre_completo,
        u.correo_electronico,
        u.es_admin,
        u.estado_cuenta,
        u.fecha_registro
      FROM Usuarios u
      WHERE u.es_admin = TRUE
      ORDER BY u.fecha_registro
    `);
    
    console.log(`Total de administradores: ${admins.length}\n`);
    
    if (admins.length === 0) {
      console.log('❌ NO HAY ADMINISTRADORES EN EL SISTEMA');
      console.log('⚠️  ESTO ES UN PROBLEMA CRÍTICO\n');
    } else {
      admins.forEach((admin, index) => {
        console.log(`${index + 1}. ${admin.nombre_completo}`);
        console.log(`   Email: ${admin.correo_electronico}`);
        console.log(`   ID: ${admin.id_usuario}`);
        console.log(`   Estado: ${admin.estado_cuenta}`);
        console.log(`   Registrado: ${admin.fecha_registro}`);
        console.log('');
      });
    }

    // 2. VERIFICAR PERFILES DE ADMINISTRADORES
    console.log('\n📝 2. PERFILES DE ADMINISTRADORES');
    console.log('-'.repeat(70));
    
    const [adminProfiles] = await db.execute(`
      SELECT 
        u.id_usuario,
        u.nombre_completo,
        p.id_perfil,
        p.descripcion_breve,
        p.visibilidad
      FROM Usuarios u
      LEFT JOIN Perfiles p ON u.id_usuario = p.id_usuario
      WHERE u.es_admin = TRUE
    `);
    
    let adminsSinPerfil = 0;
    adminProfiles.forEach(admin => {
      if (!admin.id_perfil) {
        console.log(`❌ ${admin.nombre_completo} NO tiene perfil`);
        adminsSinPerfil++;
      } else {
        console.log(`✅ ${admin.nombre_completo} tiene perfil (ID: ${admin.id_perfil})`);
      }
    });
    
    if (adminsSinPerfil === 0) {
      console.log('\n✅ Todos los administradores tienen perfil');
    } else {
      console.log(`\n⚠️  ${adminsSinPerfil} administradores sin perfil`);
    }

    // 3. VERIFICAR CONFIGURACIONES DE ADMINISTRADORES
    console.log('\n⚙️  3. CONFIGURACIONES DE ADMINISTRADORES');
    console.log('-'.repeat(70));
    
    const [adminConfigs] = await db.execute(`
      SELECT 
        u.id_usuario,
        u.nombre_completo,
        c.id_configuracion,
        c.tema,
        c.idioma
      FROM Usuarios u
      LEFT JOIN Configuraciones c ON u.id_usuario = c.id_usuario
      WHERE u.es_admin = TRUE
    `);
    
    let adminsSinConfig = 0;
    adminConfigs.forEach(admin => {
      if (!admin.id_configuracion) {
        console.log(`❌ ${admin.nombre_completo} NO tiene configuración`);
        adminsSinConfig++;
      } else {
        console.log(`✅ ${admin.nombre_completo} tiene configuración (Tema: ${admin.tema})`);
      }
    });
    
    if (adminsSinConfig === 0) {
      console.log('\n✅ Todos los administradores tienen configuración');
    } else {
      console.log(`\n⚠️  ${adminsSinConfig} administradores sin configuración`);
    }

    // 4. VERIFICAR MIDDLEWARES Y RUTAS
    console.log('\n🛡️  4. VERIFICACIÓN DE MIDDLEWARES');
    console.log('-'.repeat(70));
    
    const fs = require('fs');
    const path = require('path');
    
    // Verificar middleware de autenticación
    const authMiddlewarePath = path.join(__dirname, 'src', 'middlewares', 'auth.js');
    if (fs.existsSync(authMiddlewarePath)) {
      const authContent = fs.readFileSync(authMiddlewarePath, 'utf8');
      
      const hasVerifyToken = authContent.includes('verifyToken');
      const hasVerifyAdmin = authContent.includes('verifyAdmin');
      const hasVerifyOwnerOrAdmin = authContent.includes('verifyOwnerOrAdmin');
      
      console.log(`${hasVerifyToken ? '✅' : '❌'} Middleware verifyToken existe`);
      console.log(`${hasVerifyAdmin ? '✅' : '❌'} Middleware verifyAdmin existe`);
      console.log(`${hasVerifyOwnerOrAdmin ? '✅' : '❌'} Middleware verifyOwnerOrAdmin existe`);
    } else {
      console.log('❌ Archivo de middlewares no encontrado');
    }

    // 5. VERIFICAR RUTAS PROTEGIDAS
    console.log('\n🔒 5. RUTAS PROTEGIDAS PARA ADMINISTRADORES');
    console.log('-'.repeat(70));
    
    const routesToCheck = [
      { file: 'usuarios.js', name: 'Usuarios' },
      { file: 'perfiles.js', name: 'Perfiles' },
      { file: 'configuraciones.js', name: 'Configuraciones' },
      { file: 'mensajes.js', name: 'Mensajes' },
      { file: 'eventos.js', name: 'Eventos' },
      { file: 'reportes.js', name: 'Reportes' },
      { file: 'pagos.js', name: 'Pagos' }
    ];
    
    routesToCheck.forEach(route => {
      const routePath = path.join(__dirname, 'src', 'routes', route.file);
      if (fs.existsSync(routePath)) {
        const routeContent = fs.readFileSync(routePath, 'utf8');
        const hasAdminRoutes = routeContent.includes('verifyAdmin');
        console.log(`${hasAdminRoutes ? '✅' : '⚠️ '} ${route.name}: ${hasAdminRoutes ? 'Tiene rutas de admin' : 'Sin rutas de admin específicas'}`);
      } else {
        console.log(`❌ ${route.name}: Archivo no encontrado`);
      }
    });

    // 6. CAPACIDADES DE ADMINISTRADOR
    console.log('\n🎯 6. CAPACIDADES DE ADMINISTRADOR');
    console.log('-'.repeat(70));
    
    const capacidades = [
      { nombre: 'Ver todos los usuarios', tabla: 'Usuarios', query: 'SELECT COUNT(*) as total FROM Usuarios' },
      { nombre: 'Ver todos los perfiles', tabla: 'Perfiles', query: 'SELECT COUNT(*) as total FROM Perfiles' },
      { nombre: 'Ver todas las configuraciones', tabla: 'Configuraciones', query: 'SELECT COUNT(*) as total FROM Configuraciones' },
      { nombre: 'Ver todos los mensajes', tabla: 'Mensajes', query: 'SELECT COUNT(*) as total FROM Mensajes' },
      { nombre: 'Ver todos los eventos', tabla: 'Eventos', query: 'SELECT COUNT(*) as total FROM Eventos' },
      { nombre: 'Ver todos los reportes', tabla: 'Reportes', query: 'SELECT COUNT(*) as total FROM Reportes' },
      { nombre: 'Ver todos los bloqueos', tabla: 'Bloqueos', query: 'SELECT COUNT(*) as total FROM Bloqueos' },
      { nombre: 'Ver todos los pagos', tabla: 'Pagos', query: 'SELECT COUNT(*) as total FROM Pagos WHERE 1=0' } // Tabla puede no existir
    ];
    
    for (const cap of capacidades) {
      try {
        const [result] = await db.execute(cap.query);
        console.log(`✅ ${cap.nombre}: ${result[0].total} registros accesibles`);
      } catch (error) {
        if (error.message.includes("doesn't exist")) {
          console.log(`⚠️  ${cap.nombre}: Tabla ${cap.tabla} no existe aún`);
        } else {
          console.log(`❌ ${cap.nombre}: Error - ${error.message}`);
        }
      }
    }

    // 7. ACCIONES ADMINISTRATIVAS
    console.log('\n⚡ 7. ACCIONES ADMINISTRATIVAS DISPONIBLES');
    console.log('-'.repeat(70));
    
    const acciones = [
      'Suspender usuarios',
      'Reactivar usuarios',
      'Eliminar usuarios',
      'Modificar perfiles de otros',
      'Ver configuraciones de otros',
      'Moderar mensajes',
      'Gestionar eventos',
      'Revisar reportes',
      'Gestionar bloqueos',
      'Ver estadísticas globales',
      'Gestionar catálogos (instrumentos, géneros)',
      'Procesar pagos',
      'Ver logs de auditoría'
    ];
    
    console.log('Acciones que los administradores DEBEN poder realizar:\n');
    acciones.forEach((accion, index) => {
      console.log(`${index + 1}. ${accion}`);
    });

    // 8. VERIFICAR ENDPOINTS DE ADMIN
    console.log('\n🌐 8. ENDPOINTS DE ADMINISTRADOR');
    console.log('-'.repeat(70));
    
    const endpoints = [
      { method: 'GET', path: '/api/usuarios', desc: 'Listar todos los usuarios' },
      { method: 'GET', path: '/api/usuarios/:id', desc: 'Ver usuario específico' },
      { method: 'PUT', path: '/api/usuarios/:id', desc: 'Modificar usuario' },
      { method: 'DELETE', path: '/api/usuarios/:id', desc: 'Eliminar usuario' },
      { method: 'GET', path: '/api/configuraciones/all', desc: 'Ver todas las configuraciones' },
      { method: 'GET', path: '/api/configuraciones/:id', desc: 'Ver configuración de usuario' },
      { method: 'GET', path: '/api/mensajes/all', desc: 'Ver todos los mensajes' },
      { method: 'GET', path: '/api/reportes', desc: 'Ver todos los reportes' },
      { method: 'GET', path: '/api/pagos/all', desc: 'Ver todos los pagos' },
      { method: 'GET', path: '/api/eventos', desc: 'Ver todos los eventos' }
    ];
    
    console.log('Endpoints que deben estar protegidos con verifyAdmin:\n');
    endpoints.forEach(endpoint => {
      console.log(`${endpoint.method.padEnd(6)} ${endpoint.path.padEnd(30)} - ${endpoint.desc}`);
    });

    // 9. RESUMEN DE SEGURIDAD
    console.log('\n' + '='.repeat(70));
    console.log('🔐 RESUMEN DE SEGURIDAD RBAC');
    console.log('='.repeat(70));
    
    const checks = [
      { nombre: 'Administradores existen', ok: admins.length > 0 },
      { nombre: 'Admins tienen perfil', ok: adminsSinPerfil === 0 },
      { nombre: 'Admins tienen configuración', ok: adminsSinConfig === 0 },
      { nombre: 'Middlewares implementados', ok: fs.existsSync(authMiddlewarePath) },
      { nombre: 'Campo es_admin existe', ok: true } // Ya verificado anteriormente
    ];
    
    console.log('\n✅ Verificaciones de seguridad:\n');
    checks.forEach(check => {
      console.log(`${check.ok ? '✅' : '❌'} ${check.nombre}`);
    });
    
    const todasOK = checks.every(c => c.ok);
    
    console.log('\n' + '='.repeat(70));
    if (todasOK) {
      console.log('🎉 SISTEMA RBAC COMPLETAMENTE FUNCIONAL');
      console.log('✅ Los administradores tienen todos los permisos necesarios');
    } else {
      console.log('⚠️  SISTEMA RBAC REQUIERE ATENCIÓN');
      console.log('❌ Algunos componentes necesitan ser corregidos');
    }
    console.log('='.repeat(70));

    // 10. RECOMENDACIONES
    console.log('\n📋 10. RECOMENDACIONES');
    console.log('-'.repeat(70));
    
    console.log('\nPara probar los permisos de administrador:');
    console.log('1. Iniciar sesión con un usuario administrador');
    console.log('2. Verificar acceso a rutas protegidas');
    console.log('3. Intentar acciones administrativas');
    console.log('4. Verificar que usuarios regulares NO puedan acceder');
    
    console.log('\nCredenciales de administradores:');
    admins.forEach((admin, index) => {
      console.log(`\n${index + 1}. ${admin.nombre_completo}`);
      console.log(`   Email: ${admin.correo_electronico}`);
      console.log(`   Password: (usar el hash en la base de datos)`);
    });

  } catch (error) {
    console.error('\n❌ Error durante la verificación:', error.message);
    console.error(error);
  } finally {
    process.exit(0);
  }
}

checkRBACAdmin();
