const fc = require('fast-check');
const mensajeController = require('../controllers/mensajeController');
const Mensaje = require('../models/Mensaje');
const Usuario = require('../models/Usuario');

// Mock de los modelos
jest.mock('../models/Mensaje');
jest.mock('../models/Usuario');

describe('Mensaje Controller - Property-Based Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Feature: rbac-payments-messaging, Property 30: Usuario solo consulta sus mensajes
   * Validates: Requirements 9.4
   */
  test('Property 30: User can only access their own messages', () => {
    fc.assert(
      fc.asyncProperty(
        fc.record({
          userId: fc.integer({ min: 1, max: 1000 }),
          isAdmin: fc.boolean(),
          messageOwnerId: fc.integer({ min: 1, max: 1000 }),
          messageReceiverId: fc.integer({ min: 1, max: 1000 })
        }).filter(({ messageOwnerId, messageReceiverId }) => 
          messageOwnerId !== messageReceiverId // Excluir mensajes a sí mismo
        ),
        async ({ userId, isAdmin, messageOwnerId, messageReceiverId }) => {
          // Setup fresh req/res
          const freshReq = {
            user: { id: userId, isAdmin },
            params: { id: 1 }
          };
          
          const freshRes = {
            json: jest.fn(),
            status: jest.fn()
          };
          freshRes.status.mockReturnValue(freshRes);
          freshRes.json.mockReturnValue(freshRes);

          const mockMessage = {
            id: 1,
            id_remitente: messageOwnerId,
            id_destinatario: messageReceiverId,
            tipo: 'texto',
            contenido: 'test'
          };

          Mensaje.findById.mockResolvedValueOnce(mockMessage);

          // Execute
          await mensajeController.getById(freshReq, freshRes);

          // Verify
          const isPartOfConversation = 
            userId === messageOwnerId || userId === messageReceiverId;

          if (isAdmin || isPartOfConversation) {
            // Admin o participante puede ver el mensaje
            expect(freshRes.status).not.toHaveBeenCalledWith(403);
            // Verificar que se llamó json con el mensaje
            const jsonCalls = freshRes.json.mock.calls;
            const hasMessageCall = jsonCalls.some(call => 
              call[0] && call[0].id === mockMessage.id
            );
            expect(hasMessageCall).toBe(true);
          } else {
            // Usuario no autorizado no puede ver el mensaje
            expect(freshRes.status).toHaveBeenCalledWith(403);
            expect(freshRes.json).toHaveBeenCalledWith({
              message: 'No tienes permiso para ver este mensaje'
            });
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 31: Bloqueo impide mensajes
   * Validates: Requirements 9.5
   */
  test('Property 31: Block prevents message sending', () => {
    fc.assert(
      fc.asyncProperty(
        fc.record({
          senderId: fc.integer({ min: 1, max: 1000 }),
          receiverId: fc.integer({ min: 1, max: 1000 }),
          isBlocked: fc.boolean()
        }).filter(({ senderId, receiverId }) => senderId !== receiverId), // Excluir caso donde sender = receiver
        async ({ senderId, receiverId, isBlocked }) => {
          // Setup fresh req/res
          const freshReq = {
            user: { id: senderId, isAdmin: false },
            body: {
              id_destinatario: receiverId,
              tipo: 'texto',
              contenido: 'Mensaje de prueba válido'
            }
          };
          
          const freshRes = {
            json: jest.fn(),
            status: jest.fn()
          };
          freshRes.status.mockReturnValue(freshRes);
          freshRes.json.mockReturnValue(freshRes);

          Usuario.findById.mockResolvedValueOnce({ id: receiverId });
          Mensaje.areBlocked.mockResolvedValueOnce(isBlocked);
          
          // Mock de validación siempre válido para este test
          Mensaje.validate.mockReturnValueOnce({
            valid: true,
            errors: []
          });
          
          // Guardar el número de llamadas antes de ejecutar
          const createCallsBefore = Mensaje.create.mock.calls.length;
          Mensaje.create.mockResolvedValueOnce(123);

          // Execute
          await mensajeController.create(freshReq, freshRes);

          // Verify
          const createCallsAfter = Mensaje.create.mock.calls.length;
          const wasCreateCalled = createCallsAfter > createCallsBefore;
          
          if (isBlocked) {
            // Si hay bloqueo, debe retornar 403
            expect(freshRes.status).toHaveBeenCalledWith(403);
            expect(freshRes.json).toHaveBeenCalledWith({
              message: 'No puedes enviar mensajes a este usuario'
            });
            expect(wasCreateCalled).toBe(false);
          } else {
            // Si no hay bloqueo, debe crear el mensaje
            expect(freshRes.status).toHaveBeenCalledWith(201);
            expect(wasCreateCalled).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
