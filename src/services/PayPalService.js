/**
 * Servicio de Integración con PayPal
 * Maneja creación de pagos, ejecución y webhooks
 */

const paypal = require('@paypal/checkout-server-sdk');

class PayPalService {
  constructor() {
    this.environment = this.getEnvironment();
    this.client = new paypal.core.PayPalHttpClient(this.environment);
  }

  /**
   * Obtener entorno de PayPal (Sandbox o Production)
   */
  getEnvironment() {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
    const mode = process.env.PAYPAL_MODE || 'sandbox';

    if (!clientId || !clientSecret) {
      throw new Error('PayPal credentials not configured. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in .env');
    }

    if (mode === 'production') {
      return new paypal.core.LiveEnvironment(clientId, clientSecret);
    } else {
      return new paypal.core.SandboxEnvironment(clientId, clientSecret);
    }
  }

  /**
   * Crear una orden de pago en PayPal
   * @param {Object} paymentData - Datos del pago
   * @returns {Promise<Object>} Orden creada
   */
  async createPayment(paymentData) {
    const { monto, moneda = 'MXN', descripcion, returnUrl, cancelUrl } = paymentData;

    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{
        amount: {
          currency_code: moneda,
          value: monto.toFixed(2)
        },
        description: descripcion || 'Pago en JAMConnect'
      }],
      application_context: {
        brand_name: 'JAMConnect',
        landing_page: 'BILLING',
        user_action: 'PAY_NOW',
        return_url: returnUrl || `${process.env.FRONTEND_URL}/payment/success`,
        cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/payment/cancel`
      }
    });

    try {
      const response = await this.client.execute(request);
      
      return {
        success: true,
        orderId: response.result.id,
        status: response.result.status,
        approvalUrl: response.result.links.find(link => link.rel === 'approve')?.href,
        captureUrl: response.result.links.find(link => link.rel === 'capture')?.href,
        fullResponse: response.result
      };
    } catch (error) {
      console.error('PayPal createPayment error:', error);
      return {
        success: false,
        error: error.message,
        details: error.details || []
      };
    }
  }

  /**
   * Capturar/Ejecutar un pago aprobado
   * @param {string} orderId - ID de la orden de PayPal
   * @returns {Promise<Object>} Resultado de la captura
   */
  async capturePayment(orderId) {
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    try {
      const response = await this.client.execute(request);
      const capture = response.result.purchase_units[0].payments.captures[0];

      return {
        success: true,
        transactionId: capture.id,
        status: capture.status,
        amount: capture.amount.value,
        currency: capture.amount.currency_code,
        createTime: capture.create_time,
        updateTime: capture.update_time,
        fullResponse: response.result
      };
    } catch (error) {
      console.error('PayPal capturePayment error:', error);
      return {
        success: false,
        error: error.message,
        details: error.details || []
      };
    }
  }

  /**
   * Obtener detalles de una orden
   * @param {string} orderId - ID de la orden
   * @returns {Promise<Object>} Detalles de la orden
   */
  async getOrderDetails(orderId) {
    const request = new paypal.orders.OrdersGetRequest(orderId);

    try {
      const response = await this.client.execute(request);
      return {
        success: true,
        order: response.result
      };
    } catch (error) {
      console.error('PayPal getOrderDetails error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Reembolsar un pago
   * @param {string} captureId - ID de la captura a reembolsar
   * @param {Object} refundData - Datos del reembolso
   * @returns {Promise<Object>} Resultado del reembolso
   */
  async refundPayment(captureId, refundData = {}) {
    const request = new paypal.payments.CapturesRefundRequest(captureId);
    
    if (refundData.amount) {
      request.requestBody({
        amount: {
          value: refundData.amount.toFixed(2),
          currency_code: refundData.currency || 'MXN'
        },
        note_to_payer: refundData.note || 'Reembolso procesado'
      });
    }

    try {
      const response = await this.client.execute(request);
      return {
        success: true,
        refundId: response.result.id,
        status: response.result.status,
        amount: response.result.amount.value,
        fullResponse: response.result
      };
    } catch (error) {
      console.error('PayPal refundPayment error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Validar webhook de PayPal
   * @param {Object} headers - Headers de la petición
   * @param {Object} body - Body del webhook
   * @returns {Promise<boolean>} True si el webhook es válido
   */
  async verifyWebhook(headers, body) {
    // PayPal recomienda verificar webhooks usando su API
    // Por ahora, verificamos que tenga los campos necesarios
    
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;
    
    if (!webhookId) {
      console.warn('PAYPAL_WEBHOOK_ID not configured. Webhook verification skipped.');
      return true; // En desarrollo, permitir sin verificación
    }

    try {
      // Aquí iría la verificación real con PayPal SDK
      // Por ahora, validación básica
      const requiredFields = ['event_type', 'resource'];
      const isValid = requiredFields.every(field => body.hasOwnProperty(field));
      
      return isValid;
    } catch (error) {
      console.error('PayPal webhook verification error:', error);
      return false;
    }
  }

  /**
   * Procesar evento de webhook
   * @param {Object} webhookEvent - Evento del webhook
   * @returns {Object} Datos procesados del evento
   */
  processWebhookEvent(webhookEvent) {
    const eventType = webhookEvent.event_type;
    const resource = webhookEvent.resource;

    const eventData = {
      eventType,
      eventId: webhookEvent.id,
      createTime: webhookEvent.create_time,
      resourceType: webhookEvent.resource_type
    };

    switch (eventType) {
      case 'PAYMENT.CAPTURE.COMPLETED':
        return {
          ...eventData,
          status: 'completado',
          transactionId: resource.id,
          orderId: resource.supplementary_data?.related_ids?.order_id,
          amount: resource.amount.value,
          currency: resource.amount.currency_code
        };

      case 'PAYMENT.CAPTURE.DENIED':
      case 'PAYMENT.CAPTURE.DECLINED':
        return {
          ...eventData,
          status: 'fallido',
          transactionId: resource.id,
          orderId: resource.supplementary_data?.related_ids?.order_id,
          errorCode: resource.status_details?.reason
        };

      case 'PAYMENT.CAPTURE.REFUNDED':
        return {
          ...eventData,
          status: 'reembolsado',
          transactionId: resource.id,
          refundId: resource.id,
          amount: resource.amount.value
        };

      case 'CHECKOUT.ORDER.APPROVED':
        return {
          ...eventData,
          status: 'aprobado',
          orderId: resource.id,
          amount: resource.purchase_units[0].amount.value
        };

      default:
        return {
          ...eventData,
          status: 'desconocido'
        };
    }
  }
}

module.exports = new PayPalService();
