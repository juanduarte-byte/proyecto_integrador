const db = require('../config/db');

const Pago = {
  /**
   * Crear un nuevo pago
   * @param {Object} paymentData - Datos del pago
   * @returns {Promise<number>} ID del pago creado
   */
  create: async (paymentData) => {
    const {
      userId,
      monto,
      moneda = 'MXN',
      metodoPago,
      descripcion,
      metadata
    } = paymentData;

    const [result] = await db.execute(
      `INSERT INTO Pagos (
        id_usuario, monto, moneda, metodo_pago, descripcion, metadata
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        monto,
        moneda,
        metodoPago,
        descripcion,
        metadata ? JSON.stringify(metadata) : null
      ]
    );

    return result.insertId;
  },

  /**
   * Obtener pago por ID
   * @param {number} paymentId - ID del pago
   * @returns {Promise<Object|null>} Datos del pago
   */
  findById: async (paymentId) => {
    const [rows] = await db.execute(
      'SELECT * FROM Pagos WHERE id_pago = ?',
      [paymentId]
    );
    return rows[0] || null;
  },

  /**
   * Obtener pagos de un usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<Array>} Lista de pagos
   */
  findByUserId: async (userId) => {
    const [rows] = await db.execute(
      `SELECT * FROM Pagos 
       WHERE id_usuario = ? 
       ORDER BY fecha_creacion DESC`,
      [userId]
    );
    return rows;
  },

  /**
   * Obtener todos los pagos (solo admin)
   * @param {Object} filters - Filtros opcionales
   * @returns {Promise<Array>} Lista de pagos
   */
  findAll: async (filters = {}) => {
    let query = `
      SELECT p.*, u.correo_electronico, u.nombre_completo
      FROM Pagos p
      JOIN Usuarios u ON p.id_usuario = u.id_usuario
      WHERE 1=1
    `;
    const params = [];

    // Filtrar por estado
    if (filters.estado) {
      query += ' AND p.estado = ?';
      params.push(filters.estado);
    }

    // Filtrar por método de pago
    if (filters.metodoPago) {
      query += ' AND p.metodo_pago = ?';
      params.push(filters.metodoPago);
    }

    // Filtrar por rango de fechas
    if (filters.fechaInicio) {
      query += ' AND p.fecha_creacion >= ?';
      params.push(filters.fechaInicio);
    }
    if (filters.fechaFin) {
      query += ' AND p.fecha_creacion <= ?';
      params.push(filters.fechaFin);
    }

    query += ' ORDER BY p.fecha_creacion DESC';

    // Paginación
    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(parseInt(filters.limit));
      
      if (filters.offset) {
        query += ' OFFSET ?';
        params.push(parseInt(filters.offset));
      }
    }

    const [rows] = await db.execute(query, params);
    return rows;
  },

  /**
   * Actualizar estado del pago
   * @param {number} paymentId - ID del pago
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<number>} Filas afectadas
   */
  updateStatus: async (paymentId, updateData) => {
    const {
      estado,
      idTransaccionExterna,
      idOrdenExterna,
      respuestaProveedor,
      codigoError,
      mensajeError
    } = updateData;

    const fields = ['estado = ?'];
    const params = [estado];

    if (idTransaccionExterna) {
      fields.push('id_transaccion_externa = ?');
      params.push(idTransaccionExterna);
    }

    if (idOrdenExterna) {
      fields.push('id_orden_externa = ?');
      params.push(idOrdenExterna);
    }

    if (respuestaProveedor) {
      fields.push('respuesta_proveedor = ?');
      params.push(JSON.stringify(respuestaProveedor));
    }

    if (codigoError) {
      fields.push('codigo_error = ?');
      params.push(codigoError);
    }

    if (mensajeError) {
      fields.push('mensaje_error = ?');
      params.push(mensajeError);
    }

    // Si el estado es completado, actualizar fecha_completado
    if (estado === 'completado') {
      fields.push('fecha_completado = NOW()');
    }

    params.push(paymentId);

    const query = `UPDATE Pagos SET ${fields.join(', ')} WHERE id_pago = ?`;
    const [result] = await db.execute(query, params);
    return result.affectedRows;
  },

  /**
   * Buscar pago por ID de transacción externa
   * @param {string} externalId - ID de transacción externa
   * @returns {Promise<Object|null>} Datos del pago
   */
  findByExternalId: async (externalId) => {
    const [rows] = await db.execute(
      `SELECT * FROM Pagos 
       WHERE id_transaccion_externa = ? OR id_orden_externa = ?`,
      [externalId, externalId]
    );
    return rows[0] || null;
  },

  /**
   * Validar datos de pago
   * @param {Object} paymentData - Datos del pago
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validate: (paymentData) => {
    const errors = [];

    // Validar monto
    if (!paymentData.monto || paymentData.monto <= 0) {
      errors.push('El monto debe ser mayor a 0');
    }

    // Validar método de pago
    const metodosValidos = ['paypal', 'mercadopago', 'tarjeta', 'transferencia'];
    if (!paymentData.metodoPago || !metodosValidos.includes(paymentData.metodoPago)) {
      errors.push('Método de pago inválido. Debe ser: paypal, mercadopago, tarjeta o transferencia');
    }

    // Validar moneda
    if (paymentData.moneda && paymentData.moneda.length !== 3) {
      errors.push('Código de moneda debe tener 3 caracteres (ej: MXN, USD)');
    }

    // Validar estado (si se proporciona)
    if (paymentData.estado) {
      const estadosValidos = ['pendiente', 'completado', 'fallido', 'cancelado', 'reembolsado'];
      if (!estadosValidos.includes(paymentData.estado)) {
        errors.push('Estado inválido');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  },

  /**
   * Obtener estadísticas de pagos (solo admin)
   * @param {number} userId - ID del usuario (opcional)
   * @returns {Promise<Object>} Estadísticas
   */
  getStats: async (userId = null) => {
    let query = `
      SELECT 
        COUNT(*) as total_pagos,
        SUM(CASE WHEN estado = 'completado' THEN 1 ELSE 0 END) as pagos_completados,
        SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) as pagos_pendientes,
        SUM(CASE WHEN estado = 'fallido' THEN 1 ELSE 0 END) as pagos_fallidos,
        SUM(CASE WHEN estado = 'completado' THEN monto ELSE 0 END) as total_ingresos,
        AVG(CASE WHEN estado = 'completado' THEN monto ELSE NULL END) as promedio_pago
      FROM Pagos
    `;

    const params = [];
    if (userId) {
      query += ' WHERE id_usuario = ?';
      params.push(userId);
    }

    const [rows] = await db.execute(query, params);
    return rows[0];
  },

  /**
   * Eliminar pago (solo para testing o admin)
   * @param {number} paymentId - ID del pago
   * @returns {Promise<number>} Filas afectadas
   */
  delete: async (paymentId) => {
    const [result] = await db.execute(
      'DELETE FROM Pagos WHERE id_pago = ?',
      [paymentId]
    );
    return result.affectedRows;
  }
};

module.exports = Pago;
