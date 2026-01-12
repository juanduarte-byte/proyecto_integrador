const Configuracion = require('../models/Configuracion');

/**
 * Obtener configuración del usuario autenticado
 * @route GET /api/configuraciones
 */
exports.getMiConfiguracion = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const config = await Configuracion.findByUserId(userId);
    
    if (!config) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Configuración no encontrada'
        }
      });
    }

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error al obtener configuración:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Error al obtener configuración'
      }
    });
  }
};

/**
 * Obtener configuración de un usuario específico (solo admin)
 * @route GET /api/configuraciones/:id
 */
exports.getConfiguracionByUserId = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    
    const config = await Configuracion.findByUserId(userId);
    
    if (!config) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Configuración no encontrada'
        }
      });
    }

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error al obtener configuración:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Error al obtener configuración'
      }
    });
  }
};

/**
 * Actualizar configuración del usuario autenticado
 * @route PUT /api/configuraciones
 */
exports.updateMiConfiguracion = async (req, res) => {
  try {
    const userId = req.user.id;
    const configData = req.body;

    // Validar datos
    const validation = Configuracion.validate(configData);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Datos de configuración inválidos',
          details: validation.errors
        }
      });
    }

    // Actualizar configuración
    const affectedRows = await Configuracion.update(userId, configData);

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Configuración no encontrada'
        }
      });
    }

    // Obtener configuración actualizada
    const updatedConfig = await Configuracion.findByUserId(userId);

    res.json({
      success: true,
      message: 'Configuración actualizada exitosamente',
      data: updatedConfig
    });
  } catch (error) {
    console.error('Error al actualizar configuración:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Error al actualizar configuración'
      }
    });
  }
};

/**
 * Obtener todas las configuraciones (solo admin)
 * @route GET /api/configuraciones/all
 */
exports.getAllConfiguraciones = async (req, res) => {
  try {
    const configuraciones = await Configuracion.findAll();

    res.json({
      success: true,
      data: configuraciones,
      count: configuraciones.length
    });
  } catch (error) {
    console.error('Error al obtener configuraciones:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Error al obtener configuraciones'
      }
    });
  }
};

/**
 * Obtener configuración del sistema (solo admin)
 * @route GET /api/configuraciones/system/config
 */
exports.getSystemConfig = async (req, res) => {
  try {
    // Por ahora retornamos una configuración por defecto
    // En el futuro esto podría venir de una tabla de configuración del sistema
    const systemConfig = {
      pagos: {
        paypal: {
          enabled: process.env.PAYPAL_CLIENT_ID ? true : false,
          clientId: process.env.PAYPAL_CLIENT_ID || '',
          sandbox: process.env.PAYPAL_MODE === 'sandbox'
        },
        mercadopago: {
          enabled: process.env.MERCADOPAGO_ACCESS_TOKEN ? true : false,
          publicKey: process.env.MERCADOPAGO_PUBLIC_KEY || ''
        }
      },
      email: {
        host: process.env.EMAIL_HOST || '',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        user: process.env.EMAIL_USER || '',
        secure: process.env.EMAIL_SECURE === 'true'
      },
      general: {
        siteName: process.env.SITE_NAME || 'JAMConnect',
        siteUrl: process.env.SITE_URL || '',
        maxUploadSize: parseInt(process.env.MAX_UPLOAD_SIZE) || 10,
        sessionTimeout: parseInt(process.env.SESSION_TIMEOUT) || 60
      },
      security: {
        requireEmailVerification: process.env.REQUIRE_EMAIL_VERIFICATION === 'true',
        enableTwoFactor: process.env.ENABLE_TWO_FACTOR === 'true',
        logLoginAttempts: process.env.LOG_LOGIN_ATTEMPTS === 'true'
      }
    };

    res.json(systemConfig);
  } catch (error) {
    console.error('Error al obtener configuración del sistema:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Error al obtener configuración del sistema'
      }
    });
  }
};

/**
 * Guardar configuración del sistema (solo admin)
 * @route POST /api/configuraciones/system/config
 */
exports.saveSystemConfig = async (req, res) => {
  try {
    const config = req.body;

    // Aquí podrías guardar la configuración en una base de datos
    // Por ahora solo retornamos éxito
    console.log('Configuración del sistema recibida:', JSON.stringify(config, null, 2));

    res.json({
      success: true,
      message: 'Configuración del sistema guardada correctamente'
    });
  } catch (error) {
    console.error('Error al guardar configuración del sistema:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Error al guardar configuración del sistema'
      }
    });
  }
};
