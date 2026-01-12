/**
 * Rutas de Webhooks
 * Endpoints para recibir notificaciones de PayPal y Mercado Pago
 */

const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

/**
 * @swagger
 * /api/webhooks/paypal:
 *   post:
 *     summary: Webhook de PayPal
 *     tags: [Webhooks]
 *     description: Endpoint para recibir notificaciones de eventos de PayPal
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Webhook procesado
 */
router.post('/paypal', webhookController.paypal);

/**
 * @swagger
 * /api/webhooks/mercadopago:
 *   post:
 *     summary: Webhook de Mercado Pago
 *     tags: [Webhooks]
 *     description: Endpoint para recibir notificaciones de Mercado Pago
 *     responses:
 *       200:
 *         description: Webhook procesado
 */
router.post('/mercadopago', webhookController.mercadopago);

/**
 * @swagger
 * /api/webhooks/test:
 *   get:
 *     summary: Test de webhooks
 *     tags: [Webhooks]
 *     description: Verificar que los endpoints de webhooks están funcionando
 *     responses:
 *       200:
 *         description: Webhooks funcionando correctamente
 */
router.get('/test', webhookController.test);

module.exports = router;
