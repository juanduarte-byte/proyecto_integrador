const jwt = require('jsonwebtoken');

/**
 * Middleware para verificar token JWT
 * Extrae y valida el token del header Authorization
 */
exports.verifyToken = (req, res, next) => {
  try {
    // Extraer token del header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'NO_TOKEN',
          message: 'No se proporcionó token de autenticación'
        }
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'NO_TOKEN',
          message: 'Token de autenticación vacío'
        }
      });
    }

    // Verificar y decodificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Asignar usuario decodificado a req.user
    req.user = decoded;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'El token ha expirado'
        }
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Token inválido'
        }
      });
    }

    return res.status(401).json({
      success: false,
      error: {
        code: 'AUTH_ERROR',
        message: 'Error de autenticación'
      }
    });
  }
};

/**
 * Middleware para verificar permisos de administrador
 * Debe ejecutarse después de verifyToken
 */
exports.verifyAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'NO_USER',
        message: 'Usuario no autenticado'
      }
    });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Acceso denegado. Se requieren permisos de administrador'
      }
    });
  }

  next();
};

/**
 * Middleware para verificar que el usuario es dueño del recurso o es admin
 * Compara req.user.id con req.params.id
 */
exports.verifyOwnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'NO_USER',
        message: 'Usuario no autenticado'
      }
    });
  }

  const resourceId = parseInt(req.params.id);
  const userId = req.user.id;

  // Permitir si es admin o si es el dueño del recurso
  if (req.user.isAdmin || userId === resourceId) {
    return next();
  }

  return res.status(403).json({
    success: false,
    error: {
      code: 'FORBIDDEN',
      message: 'Acceso denegado. No tienes permisos para acceder a este recurso'
    }
  });
};

/**
 * Middleware para verificar permisos de editor
 * Debe ejecutarse después de verifyToken
 * Un editor puede crear/editar contenido pero no tiene permisos de admin
 */
exports.verifyEditor = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'NO_USER',
        message: 'Usuario no autenticado'
      }
    });
  }

  // Verificar si el usuario tiene rol de editor o admin
  if (!req.user.isEditor && !req.user.isAdmin) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Acceso denegado. Se requieren permisos de editor'
      }
    });
  }

  next();
};

/**
 * Middleware para verificar que el usuario es editor, admin o dueño del recurso
 */
exports.verifyEditorOrOwner = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'NO_USER',
        message: 'Usuario no autenticado'
      }
    });
  }

  const resourceId = parseInt(req.params.id);
  const userId = req.user.id;

  // Permitir si es admin, editor o dueño del recurso
  if (req.user.isAdmin || req.user.isEditor || userId === resourceId) {
    return next();
  }

  return res.status(403).json({
    success: false,
    error: {
      code: 'FORBIDDEN',
      message: 'Acceso denegado. No tienes permisos para acceder a este recurso'
    }
  });
};

// Mantener compatibilidad con código existente
exports.protect = exports.verifyToken;
