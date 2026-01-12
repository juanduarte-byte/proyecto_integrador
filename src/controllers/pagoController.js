/**
 * Controlador de Pagos
 * Maneja la lógica de negocio para pagos con PayPal y Mercado Pago
 */

const Pago = require('../models/Pago');
const PayPalService = require('../services/PayPalService');
const MercadoPagoService = require('../services/MercadoPagoService');

const pagoController = {
  /**
   * Iniciar un nuevo pago
   * POST /api/pagos
   */
  create: async (req, res) => {
    try {
      const { monto, metodoPago, descripcion, moneda = 'MXN' } = req.body;
      const userId = req.user.id;

      // Validar datos
      const validation = Pago.validate({ userId, monto, metodoPago, moneda });
      if (!validation.valid) {
        return res.status(400).json({
          message: 'Datos de pago inválidos',
          errors: validation.errors
        });
      }

      // Crear registro de pago en BD
      const paymentId = await Pago.create({
        userId,
        monto,
        moneda,
        metodoPago,
        descripcion
      });

      let paymentResponse;

      // Procesar según método de pago
      switch (metodoPago) {
        case 'paypal':
          paymentResponse = await PayPalService.createPayment({
            monto,
            moneda,
            descripcion
          });

          if (paymentResponse.success) {
            // Actualizar con ID de orden de PayPal
            await Pago.updateStatus(paymentId, {
              estado: 'pendiente',
              idOrdenExterna: paymentResponse.orderId,
              respuestaProveedor: paymentResponse.fullResponse
            });

            return res.status(201).json({
              message: 'Pago iniciado con PayPal',
              paymentId,
              orderId: paymentResponse.orderId,
              approvalUrl: paymentResponse.approvalUrl,
              provider: 'paypal'
            });
          } else {
            // Marcar como fallido
            await Pago.updateStatus(paymentId, {
              estado: 'fallido',
              mensajeError: paymentResponse.error
            });

            return res.status(400).json({
              message: 'Error al crear pago en PayPal',
              error: paymentResponse.error
            });
          }

        case 'mercadopago':
          paymentResponse = await MercadoPagoService.createPreference({
            userId,
            monto,
            descripcion,
            externalReference: `PAGO_${paymentId}`,
            payerEmail: req.user.email,
            payerName: req.user.nombre_completo
          });

          if (paymentResponse.success) {
            // Actualizar con ID de preferencia
            await Pago.updateStatus(paymentId, {
              estado: 'pendiente',
              idOrdenExterna: paymentResponse.preferenceId,
              respuestaProveedor: paymentResponse.fullResponse
            });

            return res.status(201).json({
              message: 'Pago iniciado con Mercado Pago',
              paymentId,
              preferenceId: paymentResponse.preferenceId,
              initPoint: paymentResponse.initPoint,
              provider: 'mercadopago'
            });
          } else {
            await Pago.updateStatus(paymentId, {
              estado: 'fallido',
              mensajeError: paymentResponse.error
            });

            return res.status(400).json({
              message: 'Error al crear preferencia en Mercado Pago',
              error: paymentResponse.error
            });
          }

        case 'tarjeta':
        case 'transferencia':
          // Estos métodos requieren procesamiento manual o integración adicional
          return res.status(201).json({
            message: `Pago registrado con método: ${metodoPago}`,
            paymentId,
            instructions: metodoPago === 'transferencia' 
              ? 'Por favor realiza la transferencia a la cuenta indicada'
              : 'Procesamiento de tarjeta pendiente'
          });

        default:
          return res.status(400).json({
            message: 'Método de pago no soportado'
          });
      }
    } catch (error) {
      console.error('Error en pagoController.create:', error);
      res.status(500).json({
        message: 'Error al procesar el pago',
        error: error.message
      });
    }
  },

  /**
   * Obtener historial de pagos del usuario
   * GET /api/pagos
   */
  getMyPayments: async (req, res) => {
    try {
      const userId = req.user.id;
      const pagos = await Pago.findByUserId(userId);

      res.json({
        message: 'Historial de pagos',
        count: pagos.length,
        pagos
      });
    } catch (error) {
      console.error('Error en pagoController.getMyPayments:', error);
      res.status(500).json({
        message: 'Error al obtener pagos',
        error: error.message
      });
    }
  },

  /**
   * Obtener todos los pagos (solo admin)
   * GET /api/pagos/all
   */
  getAllPayments: async (req, res) => {
    try {
      const filters = {
        estado: req.query.estado,
        metodoPago: req.query.metodoPago,
        fechaInicio: req.query.fechaInicio,
        fechaFin: req.query.fechaFin,
        limit: req.query.limit || 50,
        offset: req.query.offset || 0
      };

      const pagos = await Pago.findAll(filters);

      res.json({
        message: 'Todos los pagos',
        count: pagos.length,
        pagos
      });
    } catch (error) {
      console.error('Error en pagoController.getAllPayments:', error);
      res.status(500).json({
        message: 'Error al obtener pagos',
        error: error.message
      });
    }
  },

  /**
   * Obtener detalles de un pago
   * GET /api/pagos/:id
   */
  getPaymentById: async (req, res) => {
    try {
      const paymentId = req.params.id;
      const pago = await Pago.findById(paymentId);

      if (!pago) {
        return res.status(404).json({
          message: 'Pago no encontrado'
        });
      }

      // Verificar que el usuario sea dueño o admin
      if (pago.id_usuario !== req.user.id && !req.user.isAdmin) {
        return res.status(403).json({
          message: 'No tienes permiso para ver este pago'
        });
      }

      res.json({
        message: 'Detalles del pago',
        pago
      });
    } catch (error) {
      console.error('Error en pagoController.getPaymentById:', error);
      res.status(500).json({
        message: 'Error al obtener pago',
        error: error.message
      });
    }
  },

  /**
   * Capturar pago de PayPal (después de aprobación)
   * POST /api/pagos/paypal/capture/:orderId
   */
  capturePayPalPayment: async (req, res) => {
    try {
      const { orderId } = req.params;

      // Buscar pago en BD
      const pago = await Pago.findByExternalId(orderId);
      if (!pago) {
        return res.status(404).json({
          message: 'Pago no encontrado'
        });
      }

      // Capturar pago en PayPal
      const captureResult = await PayPalService.capturePayment(orderId);

      if (captureResult.success) {
        // Actualizar estado en BD
        await Pago.updateStatus(pago.id_pago, {
          estado: 'completado',
          idTransaccionExterna: captureResult.transactionId,
          respuestaProveedor: captureResult.fullResponse
        });

        res.json({
          message: 'Pago capturado exitosamente',
          transactionId: captureResult.transactionId,
          amount: captureResult.amount,
          status: captureResult.status
        });
      } else {
        // Marcar como fallido
        await Pago.updateStatus(pago.id_pago, {
          estado: 'fallido',
          mensajeError: captureResult.error
        });

        res.status(400).json({
          message: 'Error al capturar pago',
          error: captureResult.error
        });
      }
    } catch (error) {
      console.error('Error en pagoController.capturePayPalPayment:', error);
      res.status(500).json({
        message: 'Error al capturar pago',
        error: error.message
      });
    }
  },

  /**
   * Obtener estadísticas de pagos (solo admin)
   * GET /api/pagos/stats
   */
  getStats: async (req, res) => {
    try {
      const userId = req.query.userId || null;
      const stats = await Pago.getStats(userId);

      res.json({
        message: 'Estadísticas de pagos',
        stats
      });
    } catch (error) {
      console.error('Error en pagoController.getStats:', error);
      res.status(500).json({
        message: 'Error al obtener estadísticas',
        error: error.message
      });
    }
  }
};

module.exports = pagoController;
