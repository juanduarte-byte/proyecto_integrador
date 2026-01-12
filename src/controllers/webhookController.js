/**
 * Controlador de Webhooks
 * Maneja notificaciones de PayPal y Mercado Pago
 */

const Pago = require('../models/Pago');
const PayPalService = require('../services/PayPalService');
const MercadoPagoService = require('../services/MercadoPagoService');

const webhookController = {
  /**
   * Webhook de PayPal
   * POST /api/webhooks/paypal
   */
  paypal: async (req, res) => {
    try {
      const headers = req.headers;
      const body = req.body;

      console.log('PayPal Webhook received:', body.event_type);

      // Verificar webhook
      const isValid = await PayPalService.verifyWebhook(headers, body);
      if (!isValid) {
        console.warn('Invalid PayPal webhook signature');
        return res.status(401).json({
          message: 'Invalid webhook signature'
        });
      }

      // Procesar evento
      const eventData = PayPalService.processWebhookEvent(body);

      // Buscar pago en BD
      const pago = await Pago.findByExternalId(
        eventData.orderId || eventData.transactionId
      );

      if (!pago) {
        console.warn('Payment not found for webhook:', eventData);
        // Responder 200 para que PayPal no reintente
        return res.status(200).json({
          message: 'Webhook received but payment not found'
        });
      }

      // Actualizar estado según evento
      switch (eventData.status) {
        case 'completado':
          await Pago.updateStatus(pago.id_pago, {
            estado: 'completado',
            idTransaccionExterna: eventData.transactionId,
            respuestaProveedor: body.resource
          });
          break;

        case 'fallido':
          await Pago.updateStatus(pago.id_pago, {
            estado: 'fallido',
            codigoError: eventData.errorCode,
            mensajeError: 'Payment declined or denied',
            respuestaProveedor: body.resource
          });
          break;

        case 'reembolsado':
          await Pago.updateStatus(pago.id_pago, {
            estado: 'reembolsado',
            idTransaccionExterna: eventData.refundId,
            respuestaProveedor: body.resource
          });
          break;

        default:
          console.log('Unhandled PayPal event:', eventData.eventType);
      }

      res.status(200).json({
        message: 'Webhook processed successfully'
      });
    } catch (error) {
      console.error('Error processing PayPal webhook:', error);
      // Responder 200 para evitar reintentos
      res.status(200).json({
        message: 'Webhook received with errors',
        error: error.message
      });
    }
  },

  /**
   * Webhook de Mercado Pago
   * POST /api/webhooks/mercadopago
   */
  mercadopago: async (req, res) => {
    try {
      const query = req.query;
      const body = req.body;

      console.log('Mercado Pago Webhook received:', query.topic || query.type);

      // Verificar webhook
      const isValid = MercadoPagoService.verifyWebhook(query, body);
      if (!isValid) {
        console.warn('Invalid Mercado Pago webhook');
        return res.status(401).json({
          message: 'Invalid webhook'
        });
      }

      // Procesar notificación
      const result = await MercadoPagoService.processWebhookNotification(query, body);

      if (!result.success) {
        console.error('Error processing Mercado Pago webhook:', result.error);
        return res.status(200).json({
          message: 'Webhook received with errors'
        });
      }

      // Si es notificación de pago, actualizar BD
      if (result.type === 'payment') {
        // Buscar pago por external_reference
        const externalRef = result.externalReference;
        
        if (externalRef && externalRef.startsWith('PAGO_')) {
          const paymentId = parseInt(externalRef.replace('PAGO_', ''));
          const pago = await Pago.findById(paymentId);

          if (pago) {
            await Pago.updateStatus(pago.id_pago, {
              estado: result.status,
              idTransaccionExterna: result.paymentId.toString(),
              respuestaProveedor: result.fullData
            });

            console.log(`Payment ${paymentId} updated to status: ${result.status}`);
          } else {
            console.warn('Payment not found:', paymentId);
          }
        }
      }

      res.status(200).json({
        message: 'Webhook processed successfully'
      });
    } catch (error) {
      console.error('Error processing Mercado Pago webhook:', error);
      // Responder 200 para evitar reintentos
      res.status(200).json({
        message: 'Webhook received with errors',
        error: error.message
      });
    }
  },

  /**
   * Test endpoint para verificar que los webhooks están funcionando
   * GET /api/webhooks/test
   */
  test: (req, res) => {
    res.json({
      message: 'Webhook endpoints are working',
      endpoints: {
        paypal: '/api/webhooks/paypal',
        mercadopago: '/api/webhooks/mercadopago'
      },
      timestamp: new Date().toISOString()
    });
  }
};

module.exports = webhookController;
