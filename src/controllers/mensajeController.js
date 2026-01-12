const Mensaje = require('../models/Mensaje');
const Usuario = require('../models/Usuario');

/**
 * Obtener todos los mensajes (filtrado por usuario autenticado)
 * Requirements: 9.4 - Usuario solo consulta sus mensajes
 */
exports.getAll = async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.isAdmin;

    let messages;
    if (isAdmin) {
      // Admin puede ver todos los mensajes
      messages = await Mensaje.findAll();
    } else {
      // Usuario regular solo ve sus mensajes
      messages = await Mensaje.findByUser(userId);
    }

    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};

/**
 * Obtener mensaje por ID (solo si el usuario es parte de la conversación)
 * Requirements: 9.4 - Usuario solo consulta sus mensajes
 */
exports.getById = async (req, res) => {
  try {
    const message = await Mensaje.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Mensaje no encontrado' });
    }

    const userId = req.user.id;
    const isAdmin = req.user.isAdmin;

    // Verificar que el usuario sea parte de la conversación o sea admin
    if (!isAdmin && message.id_remitente !== userId && message.id_destinatario !== userId) {
      return res.status(403).json({ message: 'No tienes permiso para ver este mensaje' });
    }

    res.json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};

/**
 * Crear un nuevo mensaje con validaciones completas
 * Requirements: 9.1, 9.2, 9.3, 9.5 - Validaciones y verificación de bloqueos
 */
exports.create = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { id_destinatario, tipo, contenido, tamano_archivo, formato_archivo, ruta_archivo } = req.body;

    // Validar que el destinatario existe
    const receiver = await Usuario.findById(id_destinatario);
    if (!receiver) {
      return res.status(404).json({ message: 'Destinatario no encontrado' });
    }

    // Verificar que no haya bloqueo (Requirements 9.5)
    const areBlocked = await Mensaje.areBlocked(senderId, id_destinatario);
    if (areBlocked) {
      return res.status(403).json({ message: 'No puedes enviar mensajes a este usuario' });
    }

    // Preparar datos del mensaje
    const messageData = {
      type: tipo,
      content: contenido,
      fileSize: tamano_archivo,
      fileFormat: formato_archivo,
      filePath: ruta_archivo
    };

    // Validar el mensaje según su tipo (Requirements 9.2, 9.3)
    const validation = Mensaje.validate(messageData);
    if (!validation.valid) {
      return res.status(400).json({ 
        message: 'Validación fallida', 
        errors: validation.errors 
      });
    }

    // Crear el mensaje
    const messageId = await Mensaje.create({
      senderId,
      receiverId: id_destinatario,
      type: tipo,
      content: contenido,
      tamano_archivo,
      formato_archivo,
      ruta_archivo
    });

    res.status(201).json({ 
      message: 'Mensaje creado exitosamente', 
      id: messageId 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};

/**
 * Actualizar mensaje (solo estado de lectura)
 * Requirements: 10.3 - Actualización de estado de lectura
 */
exports.update = async (req, res) => {
  const { id } = req.params;
  const { estado_lectura } = req.body;
  
  try {
    const message = await Mensaje.findById(id);
    if (!message) {
      return res.status(404).json({ message: 'Mensaje no encontrado' });
    }

    const userId = req.user.id;
    const isAdmin = req.user.isAdmin;

    // Solo el destinatario o admin puede actualizar el estado de lectura
    if (!isAdmin && message.id_destinatario !== userId) {
      return res.status(403).json({ message: 'No tienes permiso para actualizar este mensaje' });
    }

    const affectedRows = await Mensaje.update(id, {
      estado_lectura: estado_lectura
    });

    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Mensaje no encontrado' });
    }

    res.json({ message: 'Mensaje actualizado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};

/**
 * Eliminar mensaje (solo admin o remitente)
 * Requirements: 9.4 - Control de acceso a mensajes
 */
exports.delete = async (req, res) => {
  const { id } = req.params;
  
  try {
    const message = await Mensaje.findById(id);
    if (!message) {
      return res.status(404).json({ message: 'Mensaje no encontrado' });
    }

    const userId = req.user.id;
    const isAdmin = req.user.isAdmin;

    // Solo el remitente o admin puede eliminar
    if (!isAdmin && message.id_remitente !== userId) {
      return res.status(403).json({ message: 'No tienes permiso para eliminar este mensaje' });
    }

    const affectedRows = await Mensaje.delete(id);
    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Mensaje no encontrado' });
    }

    res.json({ message: 'Mensaje eliminado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};