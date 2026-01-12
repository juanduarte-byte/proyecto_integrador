/**
 * Servicio de Integración con Mercado Pago
 * Maneja creación de preferencias, pagos y webhooks
 */

const { MercadoPagoConfig, Preference } = require('mercadopago');

class MercadoPagoService {
  constructor() {
    this.configure();
  }

  /**
   * Configurar Mercado Pago
   */
  configure() {
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

    if (!accessToken) {
      throw new Error('Mercado Pago access token not configured. Set MERCADOPAGO_ACCESS_TOKEN in .env');
    }

    // Configurar cliente de Mercado Pago con la nueva API
    this.client = new MercadoPagoConfig({ 
      accessToken: accessToken,
      options: { timeout: 5000 }
    });
    
    this.preference = new Preference(this.client);
  }

  /**
   * Crear una preferencia de pago
   * @param {Object} paymentData - Datos del pago
   * @returns {Promise<Object>} Preferencia creada
   */
  async createPreference(paymentData) {
    const {
      userId,
      monto,
      descripcion,
      externalReference,
      payerEmail,
      payerName
    } = paymentData;

    const preference = {
      items: [
        {
          title: descripcion || 'Pago en JAMConnect',
          unit_price: parseFloat(monto),
          quantity: 1,
          currency_id: 'MXN'
        }
      ],
      payer: {
        email: payerEmail,
        name: payerName
      },
      external_reference: externalReference || `USER_${userId}_${Date.now()}`,
      back_urls: {
        success: `${process.env.FRONTEND_URL}/payment/success`,
        failure: `${process.env.FRONTEND_URL}/payment/failure`,
        pending: `${process.env.FRONTEND_URL}/payment/pending`
      },
      auto_return: 'approved',
      notification_url: `${process.env.BACKEND_URL}/api/webhooks/mercadopago`,
      statement_descriptor: 'JAMConnect',
      payment_methods: {
        excluded_payment_types: [],
        installments: 12 // Permitir hasta 12 meses sin intereses
      }
    };

    try {
      const response = await this.preference.create({ body: preference });
      
      return {
        success: true,
        preferenceId: response.id,
        initPoint: response.init_point, // URL para checkout
        sandboxInitPoint: response.sandbox_init_point,
        externalReference: response.external_reference,
        fullResponse: response
      };
    } catch (error) {
      console.error('Mercado Pago createPreference error:', error);
      return {
        success: false,
        error: error.message,
        details: error.cause || []
      };
    }
  }

  /**
   * Obtener información de un pago
   * @param {string} paymentId - ID del pago
   * @returns {Promise<Object>} Información del pago
   */
  async getPaymentInfo(paymentId) {
    try {
      const response = await mercadopago.payment.get(paymentId);
      const payment = response.body;

      return {
        success: true,
        paymentId: payment.id,
        status: payment.status,
        statusDetail: payment.status_detail,
        transactionAmount: payment.transaction_amount,
        currency: payment.currency_id,
        paymentMethod: payment.payment_method_id,
        paymentType: payment.payment_type_id,
        externalReference: payment.external_reference,
        dateCreated: payment.date_created,
        dateApproved: payment.date_approved,
        payer: {
          email: payment.payer.email,
          identification: payment.payer.identification
        },
        fullResponse: payment
      };
    } catch (error) {
      console.error('Mercado Pago getPaymentInfo error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Reembolsar un pago
   * @param {string} paymentId - ID del pago a reembolsar
   * @param {number} amount - Monto a reembolsar (opcional, si no se especifica reembolsa todo)
   * @returns {Promise<Object>} Resultado del reembolso
   */
  async refundPayment(paymentId, amount = null) {
    try {
      const refundData = amount ? { amount } : {};
      const response = await mercadopago.refund.create({
        payment_id: paymentId,
        ...refundData
      });

      return {
        success: true,
        refundId: response.body.id,
        status: response.body.status,
        amount: response.body.amount,
        paymentId: response.body.payment_id,
        fullResponse: response.body
      };
    } catch (error) {
      console.error('Mercado Pago refundPayment error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Validar webhook de Mercado Pago
   * @param {Object} query - Query params de la petición
   * @param {Object} body - Body del webhook
   * @returns {boolean} True si el webhook es válido
   */
  verifyWebhook(query, body) {
    // Mercado Pago envía notificaciones con estos parámetros
    const hasRequiredParams = query.topic || query.type;
    
    // Validación básica
    if (!hasRequiredParams) {
      console.warn('Mercado Pago webhook missing required parameters');
      return false;
    }

    // En producción, aquí se debería verificar la firma del webhook
    // usando el secret configurado en Mercado Pago
    
    return true;
  }

  /**
   * Procesar notificación de webhook
   * @param {Object} query - Query params
   * @param {Object} body - Body del webhook
   * @returns {Promise<Object>} Datos procesados
   */
  async processWebhookNotification(query, body) {
    const topic = query.topic || query.type;
    const id = query.id || body.data?.id;

    if (!id) {
      return {
        success: false,
        error: 'Missing payment ID in webhook'
      };
    }

    try {
      switch (topic) {
        case 'payment':
          // Obtener información del pago
          const paymentInfo = await this.getPaymentInfo(id);
          
          if (!paymentInfo.success) {
            return paymentInfo;
          }

          // Mapear estado de Mercado Pago a nuestro sistema
          const status = this.mapPaymentStatus(paymentInfo.status);

          return {
            success: true,
            type: 'payment',
            paymentId: id,
            status,
            statusDetail: paymentInfo.statusDetail,
            amount: paymentInfo.transactionAmount,
            currency: paymentInfo.currency,
            externalReference: paymentInfo.externalReference,
            paymentMethod: paymentInfo.paymentMethod,
            dateApproved: paymentInfo.dateApproved,
            fullData: paymentInfo
          };

        case 'merchant_order':
          // Procesar orden de comercio
          return {
            success: true,
            type: 'merchant_order',
            orderId: id,
            message: 'Merchant order notification received'
          };

        default:
          return {
            success: true,
            type: 'unknown',
            message: `Unknown topic: ${topic}`
          };
      }
    } catch (error) {
      console.error('Mercado Pago processWebhookNotification error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Mapear estados de Mercado Pago a nuestro sistema
   * @param {string} mpStatus - Estado de Mercado Pago
   * @returns {string} Estado en nuestro sistema
   */
  mapPaymentStatus(mpStatus) {
    const statusMap = {
      'approved': 'completado',
      'pending': 'pendiente',
      'in_process': 'pendiente',
      'rejected': 'fallido',
      'cancelled': 'cancelado',
      'refunded': 'reembolsado',
      'charged_back': 'reembolsado'
    };

    return statusMap[mpStatus] || 'pendiente';
  }

  /**
   * Obtener métodos de pago disponibles
   * @returns {Promise<Object>} Métodos de pago
   */
  async getPaymentMethods() {
    try {
      const response = await mercadopago.payment_methods.listAll();
      
      return {
        success: true,
        methods: response.body
      };
    } catch (error) {
      console.error('Mercado Pago getPaymentMethods error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new MercadoPagoService();
