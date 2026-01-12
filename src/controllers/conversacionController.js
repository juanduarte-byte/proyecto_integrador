const Mensaje = require('../models/Mensaje');

/**
 * Obtener todas las conversaciones del usuario autenticado
 * Requirements: 10.1, 10.2, 10.4 - Agrupación, ordenamiento y conteo de no leídos
 */
exports.getAll = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Obtener conversaciones agrupadas con último mensaje y conteo de no leídos
    const conversations = await Mensaje.getConversations(userId);
    
    res.json(conversations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};

/**
 * Obtener conversación específica con un usuario
 * Requirements: 10.2, 10.3 - Ordenamiento y actualización de estado de lectura
 */
exports.getConversation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { userId: otherUserId } = req.params;
    
    // Obtener mensajes de la conversación ordenados por fecha
    const messages = await Mensaje.getConversation(userId, parseInt(otherUserId));
    
    // Marcar mensajes como leídos (los que el usuario actual recibió)
    for (const message of messages) {
      if (message.id_destinatario === userId && !message.estado_lectura) {
        await Mensaje.markAsRead(message.id_mensaje, userId);
      }
    }
    
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};

/**
 * Obtener conteo de mensajes no leídos
 * Requirements: 10.4 - Conteo de mensajes no leídos
 */
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const count = await Mensaje.countUnread(userId);
    
    res.json({ count });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};
