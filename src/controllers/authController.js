const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

/**
 * Registra un nuevo administrador
 * @route POST /api/auth/register
 */
exports.register = async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    // Verificar si el email ya existe
    const existingUser = await Usuario.findByEmail(email.toLowerCase());
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'El correo electrónico ya está registrado'
      });
    }

    // Hash de la contraseña con bcrypt
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Crear usuario en la base de datos
    const userId = await Usuario.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name: fullName.trim()
    });

    // Obtener el usuario recién creado para obtener es_admin
    const newUser = await Usuario.findById(userId);
    
    // Crear configuración por defecto para el nuevo usuario
    const Configuracion = require('../models/Configuracion');
    try {
      await Configuracion.createDefault(userId);
      console.log(`[${new Date().toISOString()}] Configuración creada para usuario ${userId}`);
    } catch (configError) {
      // Log del error pero no fallar el registro
      console.error(`[${new Date().toISOString()}] Error al crear configuración para usuario ${userId}:`, configError.message);
    }
    
    // Generar token JWT con el campo isAdmin del usuario
    const token = jwt.sign(
      { 
        id: userId, 
        email: email.toLowerCase(),
        isAdmin: newUser.es_admin || false 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRATION || '24h' }
    );

    // Log de registro exitoso (sin información sensible)
    console.log(`[${new Date().toISOString()}] Nuevo usuario registrado: ${email.toLowerCase()} (Admin: ${newUser.es_admin})`);

    // Respuesta exitosa
    res.status(201).json({
      success: true,
      message: 'Cuenta creada exitosamente',
      token,
      user: {
        id: userId,
        email: email.toLowerCase(),
        name: fullName.trim(),
        isAdmin: newUser.es_admin || false
      }
    });

  } catch (error) {
    // Log de error (sin exponer detalles al cliente)
    console.error(`[${new Date().toISOString()}] Error en registro:`, {
      message: error.message,
      code: error.code
    });

    // Manejo de errores específicos de base de datos
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'El correo electrónico ya está registrado'
      });
    }

    // Error genérico
    res.status(500).json({
      success: false,
      message: 'Error del servidor al crear la cuenta'
    });
  }
};

/**
 * Inicia sesión de un administrador
 * @route POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario por email (normalizado a minúsculas)
    const user = await Usuario.findByEmail(email.toLowerCase());
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña con bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.contraseña);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Actualizar fecha de último acceso
    await Usuario.updateLastAccess(user.id_usuario);

    // Generar token JWT con el campo isAdmin del usuario
    const token = jwt.sign(
      { 
        id: user.id_usuario,
        email: user.correo_electronico,
        isAdmin: user.es_admin || false
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRATION || '24h' }
    );

    // Log de login exitoso (sin información sensible)
    console.log(`[${new Date().toISOString()}] Login exitoso: ${email.toLowerCase()} (Admin: ${user.es_admin})`);

    // Respuesta exitosa
    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: {
        id: user.id_usuario,
        email: user.correo_electronico,
        name: user.nombre_completo,
        isAdmin: user.es_admin || false
      }
    });

  } catch (error) {
    // Log de error (sin exponer detalles al cliente)
    console.error(`[${new Date().toISOString()}] Error en login:`, {
      message: error.message,
      code: error.code
    });

    // Error genérico
    res.status(500).json({
      success: false,
      message: 'Error del servidor al iniciar sesión'
    });
  }
};

/**
 * Obtiene el perfil del usuario autenticado
 * @route GET /api/auth/profile
 */
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Buscar usuario por ID
    const user = await Usuario.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Separar nombre completo en nombre y apellido
    const nameParts = user.nombre_completo ? user.nombre_completo.split(' ') : ['', ''];
    const nombre = nameParts[0] || '';
    const apellido = nameParts.slice(1).join(' ') || '';

    // Respuesta exitosa
    res.json({
      success: true,
      id: user.id_usuario,
      email: user.correo_electronico,
      nombre: nombre,
      apellido: apellido,
      telefono: user.telefono || '',
      rol: user.es_admin ? 'Administrador' : 'Usuario',
      fecha_registro: user.fecha_registro
    });

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error al obtener perfil:`, error.message);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al obtener el perfil'
    });
  }
};

/**
 * Actualiza el perfil del usuario autenticado
 * @route PUT /api/auth/profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { nombre, apellido, telefono, currentPassword, newPassword } = req.body;

    // Buscar usuario por ID
    const user = await Usuario.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Si se proporciona cambio de contraseña, validar
    if (currentPassword && newPassword) {
      const isPasswordValid = await bcrypt.compare(currentPassword, user.contraseña);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'La contraseña actual es incorrecta'
        });
      }

      // Hash de la nueva contraseña
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
      
      // Actualizar contraseña
      await Usuario.updatePassword(userId, hashedPassword);
      console.log(`[${new Date().toISOString()}] Contraseña actualizada para usuario ${userId}`);
    }

    // Actualizar datos del perfil
    const nombreCompleto = `${nombre.trim()} ${apellido.trim()}`.trim();
    await Usuario.updateProfile(userId, {
      nombre_completo: nombreCompleto,
      telefono: telefono || null
    });

    console.log(`[${new Date().toISOString()}] Perfil actualizado para usuario ${userId}`);

    // Respuesta exitosa
    res.json({
      success: true,
      message: 'Perfil actualizado correctamente'
    });

  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error al actualizar perfil:`, error.message);
    res.status(500).json({
      success: false,
      message: 'Error del servidor al actualizar el perfil'
    });
  }
};