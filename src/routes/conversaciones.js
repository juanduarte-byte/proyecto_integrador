const express = require('express');
const router = express.Router();
const conversacionController = require('../controllers/conversacionController');
const { verifyToken } = require('../middlewares/auth');

/**
 * @route   GET /api/conversaciones
 * @desc    Obtener todas las conversaciones del usuario autenticado
 * @access  Private
 */
router.get('/', verifyToken, conversacionController.getAll);

/**
 * @route   GET /api/conversaciones/unread-count
 * @desc    Obtener conteo de mensajes no leídos
 * @access  Private
 */
router.get('/unread-count', verifyToken, conversacionController.getUnreadCount);

/**
 * @route   GET /api/conversaciones/:userId
 * @desc    Obtener conversación específica con un usuario
 * @access  Private
 */
router.get('/:userId', verifyToken, conversacionController.getConversation);

module.exports = router;
