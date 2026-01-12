const express = require('express');
const router = express.Router();
const configuracionController = require('../controllers/configuracionController');
const { verifyToken, verifyAdmin, verifyOwnerOrAdmin } = require('../middlewares/auth');

/**
 * @swagger
 * tags:
 *   name: Configuraciones
 *   description: Gestión de configuraciones de usuario
 */

/**
 * @swagger
 * /api/configuraciones:
 *   get:
 *     summary: Obtener configuración del usuario autenticado
 *     tags: [Configuraciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Configuración obtenida exitosamente
 *       401:
 *         description: No autorizado
 *       404:
 *         description: Configuración no encontrada
 */
router.get('/', verifyToken, configuracionController.getMiConfiguracion);

/**
 * @swagger
 * /api/configuraciones:
 *   put:
 *     summary: Actualizar configuración del usuario autenticado
 *     tags: [Configuraciones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               notificaciones_email:
 *                 type: boolean
 *               notificaciones_push:
 *                 type: boolean
 *               perfil_visible:
 *                 type: string
 *                 enum: [publico, privado, solo_contactos]
 *               tema:
 *                 type: string
 *                 enum: [claro, oscuro, auto]
 *     responses:
 *       200:
 *         description: Configuración actualizada exitosamente
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autorizado
 */
router.put('/', verifyToken, configuracionController.updateMiConfiguracion);

/**
 * @swagger
 * /api/configuraciones/all:
 *   get:
 *     summary: Obtener todas las configuraciones (solo admin)
 *     tags: [Configuraciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Configuraciones obtenidas exitosamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado
 */
router.get('/all', verifyToken, verifyAdmin, configuracionController.getAllConfiguraciones);

/**
 * @swagger
 * /api/configuraciones/{id}:
 *   get:
 *     summary: Obtener configuración de un usuario específico (admin o dueño)
 *     tags: [Configuraciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Configuración obtenida exitosamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado
 *       404:
 *         description: Configuración no encontrada
 */
router.get('/:id', verifyToken, verifyOwnerOrAdmin, configuracionController.getConfiguracionByUserId);

/**
 * @swagger
 * /api/configuracion:
 *   get:
 *     summary: Obtener configuración del sistema (solo admin)
 *     tags: [Configuraciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Configuración del sistema obtenida
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado
 */
router.get('/system/config', verifyToken, verifyAdmin, configuracionController.getSystemConfig);

/**
 * @swagger
 * /api/configuracion:
 *   post:
 *     summary: Guardar configuración del sistema (solo admin)
 *     tags: [Configuraciones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Configuración guardada exitosamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Acceso denegado
 */
router.post('/system/config', verifyToken, verifyAdmin, configuracionController.saveSystemConfig);

module.exports = router;
