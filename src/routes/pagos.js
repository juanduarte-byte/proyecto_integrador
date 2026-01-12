/**
 * Rutas de Pagos
 * Endpoints para gestión de pagos con PayPal y Mercado Pago
 */

const express = require('express');
const router = express.Router();
const pagoController = require('../controllers/pagoController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

/**
 * @swagger
 * /api/pagos:
 *   post:
 *     summary: Crear un nuevo pago
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - monto
 *               - metodoPago
 *             properties:
 *               monto:
 *                 type: number
 *                 example: 299.99
 *               metodoPago:
 *                 type: string
 *                 enum: [paypal, mercadopago, tarjeta, transferencia]
 *                 example: paypal
 *               descripcion:
 *                 type: string
 *                 example: Suscripción Premium
 *               moneda:
 *                 type: string
 *                 example: MXN
 *     responses:
 *       201:
 *         description: Pago iniciado exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 */
router.post('/', verifyToken, pagoController.create);

/**
 * @swagger
 * /api/pagos:
 *   get:
 *     summary: Obtener historial de pagos del usuario
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de pagos del usuario
 *       401:
 *         description: No autenticado
 */
router.get('/', verifyToken, pagoController.getMyPayments);

/**
 * @swagger
 * /api/pagos/all:
 *   get:
 *     summary: Obtener todos los pagos (solo admin)
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *           enum: [pendiente, completado, fallido, cancelado, reembolsado]
 *       - in: query
 *         name: metodoPago
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *       - in: query
 *         name: offset
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Lista de todos los pagos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado (requiere admin)
 */
router.get('/all', verifyToken, verifyAdmin, pagoController.getAllPayments);

/**
 * @swagger
 * /api/pagos/stats:
 *   get:
 *     summary: Obtener estadísticas de pagos (solo admin)
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: number
 *         description: ID de usuario para filtrar estadísticas (opcional)
 *     responses:
 *       200:
 *         description: Estadísticas de pagos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado
 */
router.get('/stats', verifyToken, verifyAdmin, pagoController.getStats);

/**
 * @swagger
 * /api/pagos/{id}:
 *   get:
 *     summary: Obtener detalles de un pago
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Detalles del pago
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No autorizado
 *       404:
 *         description: Pago no encontrado
 */
router.get('/:id', verifyToken, pagoController.getPaymentById);

/**
 * @swagger
 * /api/pagos/paypal/capture/{orderId}:
 *   post:
 *     summary: Capturar pago de PayPal después de aprobación
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pago capturado exitosamente
 *       400:
 *         description: Error al capturar pago
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Pago no encontrado
 */
router.post('/paypal/capture/:orderId', verifyToken, pagoController.capturePayPalPayment);

module.exports = router;
