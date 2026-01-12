const fc = require('fast-check');
const jwt = require('jsonwebtoken');
const { verifyToken, verifyAdmin, verifyOwnerOrAdmin } = require('../middlewares/auth');

// Mock de req, res, next
const createMockReq = (token) => ({
  headers: {
    authorization: token ? `Bearer ${token}` : undefined
  }
});

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockNext = jest.fn();

describe('Auth Middleware - Property-Based Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret-key-for-testing';
  });

  /**
   * Feature: rbac-payments-messaging, Property 1: Token JWT contiene campo isAdmin
   * Validates: Requirements 1.4
   */
  test('Property 1: JWT token contains isAdmin field for any user', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.integer({ min: 1, max: 10000 }),
          email: fc.emailAddress(),
          isAdmin: fc.boolean()
        }),
        (user) => {
          // Generar token con el usuario
          const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '1h' });
          
          // Decodificar token
          const decoded = jwt.decode(token);
          
          // Verificar que contiene isAdmin
          expect(decoded).toHaveProperty('isAdmin');
          expect(decoded.isAdmin).toBe(user.isAdmin);
          expect(typeof decoded.isAdmin).toBe('boolean');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 2: Middleware verifica permisos de admin
   * Validates: Requirements 1.1, 2.3
   */
  test('Property 2: verifyAdmin middleware checks isAdmin field', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.integer({ min: 1 }),
          email: fc.emailAddress(),
          isAdmin: fc.boolean()
        }),
        (user) => {
          const req = { user };
          const res = createMockRes();
          const next = jest.fn();

          verifyAdmin(req, res, next);

          if (user.isAdmin) {
            // Si es admin, debe llamar next()
            expect(next).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalled();
          } else {
            // Si no es admin, debe retornar 403
            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith(
              expect.objectContaining({
                success: false,
                error: expect.objectContaining({
                  code: 'FORBIDDEN'
                })
              })
            );
            expect(next).not.toHaveBeenCalled();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 3: Usuario regular no accede a rutas admin
   * Validates: Requirements 1.2, 2.4
   */
  test('Property 3: Regular users cannot access admin routes', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.integer({ min: 1 }),
          email: fc.emailAddress(),
          isAdmin: fc.constant(false) // Siempre usuario regular
        }),
        (user) => {
          const req = { user };
          const res = createMockRes();
          const next = jest.fn();

          verifyAdmin(req, res, next);

          // Debe retornar 403
          expect(res.status).toHaveBeenCalledWith(403);
          expect(next).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 4: Administrador accede a todas las rutas
   * Validates: Requirements 1.3
   */
  test('Property 4: Admins can access all routes', () => {
    fc.assert(
      fc.property(
        fc.record({
          id: fc.integer({ min: 1 }),
          email: fc.emailAddress(),
          isAdmin: fc.constant(true) // Siempre admin
        }),
        (user) => {
          const req = { user };
          const res = createMockRes();
          const next = jest.fn();

          verifyAdmin(req, res, next);

          // Debe llamar next()
          expect(next).toHaveBeenCalled();
          expect(res.status).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 5: Token inválido retorna 401
   * Validates: Requirements 2.2
   */
  test('Property 5: Invalid tokens return 401', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant(''), // Token vacío
          fc.constant('invalid-token'), // Token inválido
          fc.string({ minLength: 10, maxLength: 50 }), // String aleatorio
          fc.constant('Bearer '), // Solo "Bearer "
          fc.constant(null), // null
          fc.constant(undefined) // undefined
        ),
        (invalidToken) => {
          const req = createMockReq(invalidToken);
          const res = createMockRes();
          const next = jest.fn();

          verifyToken(req, res, next);

          // Debe retornar 401
          expect(res.status).toHaveBeenCalledWith(401);
          expect(next).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 6: Usuario solo accede a sus propios recursos
   * Validates: Requirements 3.2
   */
  test('Property 6: Users can only access their own resources', () => {
    fc.assert(
      fc.property(
        fc.record({
          userId: fc.integer({ min: 1, max: 1000 }),
          resourceId: fc.integer({ min: 1, max: 1000 }),
          isAdmin: fc.constant(false)
        }),
        ({ userId, resourceId, isAdmin }) => {
          const req = {
            user: { id: userId, isAdmin },
            params: { id: resourceId.toString() }
          };
          const res = createMockRes();
          const next = jest.fn();

          verifyOwnerOrAdmin(req, res, next);

          if (userId === resourceId) {
            // Si es su propio recurso, debe permitir acceso
            expect(next).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalled();
          } else {
            // Si no es su recurso, debe denegar acceso
            expect(res.status).toHaveBeenCalledWith(403);
            expect(next).not.toHaveBeenCalled();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 7: Administrador accede a cualquier recurso de usuario
   * Validates: Requirements 3.3
   */
  test('Property 7: Admins can access any user resource', () => {
    fc.assert(
      fc.property(
        fc.record({
          adminId: fc.integer({ min: 1, max: 100 }),
          resourceId: fc.integer({ min: 1, max: 1000 })
        }),
        ({ adminId, resourceId }) => {
          const req = {
            user: { id: adminId, isAdmin: true },
            params: { id: resourceId.toString() }
          };
          const res = createMockRes();
          const next = jest.fn();

          verifyOwnerOrAdmin(req, res, next);

          // Admin siempre debe tener acceso
          expect(next).toHaveBeenCalled();
          expect(res.status).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 }
    );
  });
});
