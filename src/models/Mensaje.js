const db = require('../config/db');

const Mensaje = {
  /**
   * Crear mensaje con validaciones
   * @param {Object} newMessage - Datos del mensaje
   * @returns {Promise<number>} ID del mensaje creado
   */
  create: async (newMessage) => {
    const fields = ['id_remitente', 'id_destinatario', 'tipo', 'contenido'];
    const values = [newMessage.senderId, newMessage.receiverId, newMessage.type, newMessage.content];
    
    // Agregar campos opcionales de archivo multimedia
    if (newMessage.fileSize) {
      fields.push('tamano_archivo');
      values.push(newMessage.fileSize);
    }
    if (newMessage.fileFormat) {
      fields.push('formato_archivo');
      values.push(newMessage.fileFormat);
    }
    if (newMessage.filePath) {
      fields.push('ruta_archivo');
      values.push(newMessage.filePath);
    }
    
    const placeholders = fields.map(() => '?').join(', ');
    const query = `INSERT INTO Mensajes (${fields.join(', ')}) VALUES (${placeholders})`;
    
    const [result] = await db.execute(query, values);
    return result.insertId;
  },

  /**
   * Obtener conversación entre dos usuarios
   * @param {number} userId1 - ID del primer usuario
   * @param {number} userId2 - ID del segundo usuario
   * @returns {Promise<Array>} Lista de mensajes
   */
  getConversation: async (userId1, userId2) => {
    const [rows] = await db.execute(
      `SELECT * FROM Mensajes 
       WHERE (id_remitente = ? AND id_destinatario = ?) 
          OR (id_remitente = ? AND id_destinatario = ?) 
       ORDER BY fecha_envio ASC`,
      [userId1, userId2, userId2, userId1]
    );
    return rows;
  },

  /**
   * Obtener todas las conversaciones de un usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<Array>} Lista de conversaciones con último mensaje
   */
  getConversations: async (userId) => {
    const [rows] = await db.execute(
      `SELECT 
        CASE 
          WHEN id_remitente = ? THEN id_destinatario 
          ELSE id_remitente 
        END as interlocutor_id,
        u.nombre_completo as interlocutor_nombre,
        u.correo_electronico as interlocutor_email,
        MAX(fecha_envio) as ultima_fecha,
        (SELECT contenido FROM Mensajes m2 
         WHERE (m2.id_remitente = ? AND m2.id_destinatario = interlocutor_id)
            OR (m2.id_remitente = interlocutor_id AND m2.id_destinatario = ?)
         ORDER BY fecha_envio DESC LIMIT 1) as ultimo_mensaje,
        (SELECT COUNT(*) FROM Mensajes m3
         WHERE m3.id_destinatario = ? 
           AND m3.id_remitente = interlocutor_id
           AND m3.estado_lectura = FALSE) as mensajes_no_leidos
       FROM Mensajes m
       JOIN Usuarios u ON u.id_usuario = CASE 
         WHEN m.id_remitente = ? THEN m.id_destinatario 
         ELSE m.id_remitente 
       END
       WHERE id_remitente = ? OR id_destinatario = ?
       GROUP BY interlocutor_id, u.nombre_completo, u.correo_electronico
       ORDER BY ultima_fecha DESC`,
      [userId, userId, userId, userId, userId, userId, userId]
    );
    return rows;
  },

  /**
   * Marcar mensaje como leído
   * @param {number} messageId - ID del mensaje
   * @param {number} userId - ID del usuario que lee
   * @returns {Promise<number>} Filas afectadas
   */
  markAsRead: async (messageId, userId) => {
    const [result] = await db.execute(
      'UPDATE Mensajes SET estado_lectura = TRUE WHERE id_mensaje = ? AND id_destinatario = ?',
      [messageId, userId]
    );
    return result.affectedRows;
  },

  /**
   * Contar mensajes no leídos
   * @param {number} userId - ID del usuario
   * @returns {Promise<number>} Cantidad de mensajes no leídos
   */
  countUnread: async (userId) => {
    const [rows] = await db.execute(
      'SELECT COUNT(*) as count FROM Mensajes WHERE id_destinatario = ? AND estado_lectura = FALSE',
      [userId]
    );
    return rows[0].count;
  },

  /**
   * Validar mensaje según tipo
   * @param {Object} messageData - Datos del mensaje
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validate: (messageData) => {
    const errors = [];
    const { type, content, fileSize, fileFormat } = messageData;

    // Validar tipo
    if (!['texto', 'imagen', 'audio', 'video'].includes(type)) {
      errors.push('Tipo de mensaje inválido. Debe ser: texto, imagen, audio o video');
    }

    // Validaciones por tipo
    if (type === 'texto') {
      if (!content || content.trim().length === 0) {
        errors.push('El contenido del mensaje de texto no puede estar vacío');
      }
      if (content && content.length > 5000) {
        errors.push('El mensaje de texto no puede exceder 5000 caracteres');
      }
    }

    if (type === 'imagen') {
      const validFormats = ['jpg', 'jpeg', 'png', 'gif'];
      if (fileFormat && !validFormats.includes(fileFormat.toLowerCase())) {
        errors.push('Formato de imagen inválido. Formatos permitidos: JPG, PNG, GIF');
      }
      if (fileSize && fileSize > 5 * 1024 * 1024) { // 5MB
        errors.push('El tamaño de la imagen no puede exceder 5MB');
      }
    }

    if (type === 'audio') {
      const validFormats = ['mp3', 'wav', 'ogg'];
      if (fileFormat && !validFormats.includes(fileFormat.toLowerCase())) {
        errors.push('Formato de audio inválido. Formatos permitidos: MP3, WAV, OGG');
      }
      if (fileSize && fileSize > 10 * 1024 * 1024) { // 10MB
        errors.push('El tamaño del audio no puede exceder 10MB');
      }
    }

    if (type === 'video') {
      const validFormats = ['mp4', 'webm', 'avi'];
      if (fileFormat && !validFormats.includes(fileFormat.toLowerCase())) {
        errors.push('Formato de video inválido. Formatos permitidos: MP4, WEBM, AVI');
      }
      if (fileSize && fileSize > 50 * 1024 * 1024) { // 50MB
        errors.push('El tamaño del video no puede exceder 50MB');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * Verificar si usuarios están bloqueados
   * @param {number} userId1 - ID del primer usuario
   * @param {number} userId2 - ID del segundo usuario
   * @returns {Promise<boolean>} true si están bloqueados
   */
  areBlocked: async (userId1, userId2) => {
    const [rows] = await db.execute(
      `SELECT COUNT(*) as count FROM Bloqueos 
       WHERE (id_bloqueador = ? AND id_bloqueado = ?) 
          OR (id_bloqueador = ? AND id_bloqueado = ?)`,
      [userId1, userId2, userId2, userId1]
    );
    return rows[0].count > 0;
  },

  // Métodos legacy (mantener compatibilidad)
  findBySenderAndReceiver: async (senderId, receiverId) => {
    return Mensaje.getConversation(senderId, receiverId);
  },

  findAll: async () => {
    const [rows] = await db.execute('SELECT * FROM Mensajes ORDER BY fecha_envio DESC');
    return rows;
  },

  findByUser: async (userId) => {
    const [rows] = await db.execute(
      'SELECT * FROM Mensajes WHERE id_remitente = ? OR id_destinatario = ? ORDER BY fecha_envio DESC',
      [userId, userId]
    );
    return rows;
  },

  findById: async (id) => {
    const [rows] = await db.execute('SELECT * FROM Mensajes WHERE id_mensaje = ?', [id]);
    return rows[0];
  },

  update: async (id, messageData) => {
    let query = 'UPDATE Mensajes SET ';
    const params = [];
    const fields = [];

    if (messageData.senderId) {
      fields.push('id_remitente = ?');
      params.push(messageData.senderId);
    }
    if (messageData.receiverId) {
      fields.push('id_destinatario = ?');
      params.push(messageData.receiverId);
    }
    if (messageData.type) {
      fields.push('tipo = ?');
      params.push(messageData.type);
    }
    if (messageData.content) {
      fields.push('contenido = ?');
      params.push(messageData.content);
    }
    if (messageData.estado_lectura !== undefined) {
      fields.push('estado_lectura = ?');
      params.push(messageData.estado_lectura);
    }

    if (fields.length === 0) return 0;

    query += fields.join(', ') + ' WHERE id_mensaje = ?';
    params.push(id);

    const [result] = await db.execute(query, params);
    return result.affectedRows;
  },

  delete: async (id) => {
    const [result] = await db.execute('DELETE FROM Mensajes WHERE id_mensaje = ?', [id]);
    return result.affectedRows;
  }
};

module.exports = Mensaje;