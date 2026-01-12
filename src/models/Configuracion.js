const db = require('../config/db');

const Configuracion = {
  /**
   * Crear configuración por defecto para nuevo usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<number>} ID de configuración creada
   */
  createDefault: async (userId) => {
    const [result] = await db.execute(
      `INSERT INTO Configuraciones (id_usuario) VALUES (?)`,
      [userId]
    );
    return result.insertId;
  },

  /**
   * Obtener configuración de usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<Object|null>} Configuración del usuario o null
   */
  findByUserId: async (userId) => {
    const [rows] = await db.execute(
      'SELECT * FROM Configuraciones WHERE id_usuario = ?',
      [userId]
    );
    return rows[0] || null;
  },

  /**
   * Actualizar configuración
   * @param {number} userId - ID del usuario
   * @param {Object} config - Datos de configuración
   * @returns {Promise<number>} Filas afectadas
   */
  update: async (userId, config) => {
    const fields = [];
    const params = [];

    // Notificaciones
    if (config.notificaciones_email !== undefined) {
      fields.push('notificaciones_email = ?');
      params.push(config.notificaciones_email);
    }
    if (config.notificaciones_push !== undefined) {
      fields.push('notificaciones_push = ?');
      params.push(config.notificaciones_push);
    }
    if (config.notificaciones_mensajes !== undefined) {
      fields.push('notificaciones_mensajes = ?');
      params.push(config.notificaciones_mensajes);
    }
    if (config.notificaciones_eventos !== undefined) {
      fields.push('notificaciones_eventos = ?');
      params.push(config.notificaciones_eventos);
    }

    // Privacidad
    if (config.perfil_visible) {
      fields.push('perfil_visible = ?');
      params.push(config.perfil_visible);
    }
    if (config.mostrar_email !== undefined) {
      fields.push('mostrar_email = ?');
      params.push(config.mostrar_email);
    }
    if (config.permitir_mensajes) {
      fields.push('permitir_mensajes = ?');
      params.push(config.permitir_mensajes);
    }

    // Preferencias
    if (config.idioma) {
      fields.push('idioma = ?');
      params.push(config.idioma);
    }
    if (config.tema) {
      fields.push('tema = ?');
      params.push(config.tema);
    }
    if (config.zona_horaria) {
      fields.push('zona_horaria = ?');
      params.push(config.zona_horaria);
    }

    if (fields.length === 0) {
      return 0;
    }

    const query = `UPDATE Configuraciones SET ${fields.join(', ')} WHERE id_usuario = ?`;
    params.push(userId);

    const [result] = await db.execute(query, params);
    return result.affectedRows;
  },

  /**
   * Eliminar configuración (normalmente se hace en cascada)
   * @param {number} userId - ID del usuario
   * @returns {Promise<number>} Filas afectadas
   */
  delete: async (userId) => {
    const [result] = await db.execute(
      'DELETE FROM Configuraciones WHERE id_usuario = ?',
      [userId]
    );
    return result.affectedRows;
  },

  /**
   * Validar valores de configuración
   * @param {Object} config - Configuración a validar
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validate: (config) => {
    const errors = [];

    // Validar perfil_visible
    if (config.perfil_visible && !['publico', 'privado', 'solo_contactos'].includes(config.perfil_visible)) {
      errors.push('perfil_visible debe ser: publico, privado o solo_contactos');
    }

    // Validar permitir_mensajes
    if (config.permitir_mensajes && !['todos', 'solo_contactos', 'nadie'].includes(config.permitir_mensajes)) {
      errors.push('permitir_mensajes debe ser: todos, solo_contactos o nadie');
    }

    // Validar tema
    if (config.tema && !['claro', 'oscuro', 'auto'].includes(config.tema)) {
      errors.push('tema debe ser: claro, oscuro o auto');
    }

    // Validar idioma (código de 2-5 caracteres)
    if (config.idioma && (config.idioma.length < 2 || config.idioma.length > 5)) {
      errors.push('idioma debe tener entre 2 y 5 caracteres');
    }

    // Validar booleanos
    const booleanFields = [
      'notificaciones_email',
      'notificaciones_push',
      'notificaciones_mensajes',
      'notificaciones_eventos',
      'mostrar_email'
    ];

    booleanFields.forEach(field => {
      if (config[field] !== undefined && typeof config[field] !== 'boolean') {
        errors.push(`${field} debe ser un valor booleano`);
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * Obtener todas las configuraciones (solo admin)
   * @returns {Promise<Array>} Lista de configuraciones
   */
  findAll: async () => {
    const [rows] = await db.execute(`
      SELECT c.*, u.correo_electronico, u.nombre_completo
      FROM Configuraciones c
      JOIN Usuarios u ON c.id_usuario = u.id_usuario
      ORDER BY c.fecha_creacion DESC
    `);
    return rows;
  }
};

module.exports = Configuracion;
