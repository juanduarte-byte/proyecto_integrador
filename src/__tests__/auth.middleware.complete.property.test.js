const fc = require('fast-check');
const jwt = require('jsonwebtoken');
const { verifyToken, verifyAdmin, verifyOwnerOrAdmin } = require('../middlewares/auth');

describe('Auth Middleware - Property-Based Tests', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      headers: {},
      params: {},
      user: null
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    process.env.JWT_SECRET = 'test-secret-key';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Feature: rbac-payments-messaging, Property 1: Token JWT contiene campo isAdmin
   * Validates: Requirements 1.4
   */
  test('Property 1: JWT token contains isAdmin field', () => {
    fc.assert(
      fc.property(
        fc.record({
          userId: fc.integer({ min: 1, max: 1000 }),
          email: fc.emailAddress(),
          isAdmin: fc.boolean()
        }),
        ({ userId, email, isAdmin }) => {
          // Generar token con isAdmin
          const token = jwt.sign(
            { id: userId, email, isAdmin },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
          );

          req.headers.authorization = `Bearer ${token}`;

          // Execute
          verifyToken(req, res, next);

          // Verify
          expect(next).toHaveBeenCalled();
          expect(req.user).toBeDefined();
          expect(req.user).toHaveProperty('isAdmin');
          expect(typeof req.user.isAdmin).toBe('boolean');
          expect(req.user.isAdmin).toBe(isAdmin);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 2: Middleware verifica permisos de admin
   * Validates: Requirements 1.1, 2.3
   */
  test('Property 2: Middleware verifies admin permissions', () => {
    fc.assert(
      fc.property(
        fc.record({
          userId: fc.integer({ min: 1, max: 1000 }),
          isAdmin: fc.boolean()
        }),
        ({ userId, isAdmin }) => {
          // Setup con mocks frescos
          const freshReq = {
            headers: {},
            params: {},
            user: { id: userId, isAdmin }
          };
          const freshRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
          };
          const freshNext = jest.fn();

          // Execute
          verifyAdmin(freshReq, freshRes, freshNext);

          // Verify
          if (isAdmin) {
            expect(freshNext).toHaveBeenCalled();
            expect(freshRes.status).not.toHaveBeenCalledWith(403);
          } else {
            expect(freshRes.status).toHaveBeenCalledWith(403);
            expect(freshRes.json).toHaveBeenCalledWith({
              success: false,
              error: {
                code: 'FORBIDDEN',
                message: 'Acceso denegado. Se requieren permisos de administrador'
              }
            });
            expect(freshNext).not.toHaveBeenCalled();
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 4: Administrador accede a todas las rutas
   * Validates: Requirements 1.3
   */
  test('Property 4: Admin can access all routes', () => {
    fc.assert(
      fc.property(
        fc.record({
          adminId: fc.integer({ min: 1, max: 1000 }),
          resourceId: fc.integer({ min: 1, max: 1000 })
        }),
        ({ adminId, resourceId }) => {
          // Setup con mocks frescos - usuario admin
          const freshReq = {
            headers: {},
            params: { id: resourceId.toString() },
            user: { id: adminId, isAdmin: true }
          };
          const freshRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
          };
          const freshNext = jest.fn();

          // Execute
          verifyOwnerOrAdmin(freshReq, freshRes, freshNext);

          // Verify - admin siempre puede acceder
          expect(freshNext).toHaveBeenCalled();
          expect(freshRes.status).not.toHaveBeenCalledWith(403);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 5: Token inválido retorna 401
   * Validates: Requirements 2.2
   */
  test('Property 5: Invalid token returns 401', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 10, maxLength: 100 }),
        (invalidToken) => {
          // Setup con token inválido
          req.headers.authorization = `Bearer ${invalidToken}`;

          // Execute
          verifyToken(req, res, next);

          // Verify
          expect(res.status).toHaveBeenCalledWith(401);
          expect(next).not.toHaveBeenCalled();
          
          // Verificar que se retorna un error estructurado
          const jsonCall = res.json.mock.calls[0];
          expect(jsonCall).toBeDefined();
          expect(jsonCall[0]).toHaveProperty('success', false);
          expect(jsonCall[0]).toHaveProperty('error');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 6: Usuario solo accede a sus propios recursos
   * Validates: Requirements 3.2
   */
  test('Property 6: User can only access their own resources', () => {
    fc.assert(
      fc.property(
        fc.record({
          userId: fc.integer({ min: 1, max: 1000 }),
          resourceId: fc.integer({ min: 1, max: 1000 })
        }),
        ({ userId, resourceId }) => {
          // Setup con mocks frescos - usuario regular (no admin)
          const freshReq = {
            headers: {},
            params: { id: resourceId.toString() },
            user: { id: userId, isAdmin: false }
          };
          const freshRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
          };
          const freshNext = jest.fn();

          // Execute
          verifyOwnerOrAdmin(freshReq, freshRes, freshNext);

          // Verify
          if (userId === resourceId) {
            // Usuario puede acceder a su propio recurso
            expect(freshNext).toHaveBeenCalled();
            expect(freshRes.status).not.toHaveBeenCalledWith(403);
          } else {
            // Usuario no puede acceder a recursos de otros
            expect(freshRes.status).toHaveBeenCalledWith(403);
            expect(freshRes.json).toHaveBeenCalledWith({
              success: false,
              error: {
                code: 'FORBIDDEN',
                message: 'Acceso denegado. No tienes permisos para acceder a este recurso'
              }
            });
            expect(freshNext).not.toHaveBeenCalled();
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
  test('Property 7: Admin can access any user resource', () => {
    fc.assert(
      fc.property(
        fc.record({
          adminId: fc.integer({ min: 1, max: 1000 }),
          targetUserId: fc.integer({ min: 1, max: 1000 })
        }),
        ({ adminId, targetUserId }) => {
          // Setup con mocks frescos - usuario admin
          const freshReq = {
            headers: {},
            params: { id: targetUserId.toString() },
            user: { id: adminId, isAdmin: true }
          };
          const freshRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
          };
          const freshNext = jest.fn();

          // Execute
          verifyOwnerOrAdmin(freshReq, freshRes, freshNext);

          // Verify - admin puede acceder a cualquier recurso
          expect(freshNext).toHaveBeenCalled();
          expect(freshRes.status).not.toHaveBeenCalledWith(403);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Test adicional: Token sin Bearer prefix
   */
  test('Property: Token without Bearer prefix returns 401', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 10, maxLength: 100 }),
        (token) => {
          // Setup sin Bearer prefix
          req.headers.authorization = token;

          // Execute
          verifyToken(req, res, next);

          // Verify
          expect(res.status).toHaveBeenCalledWith(401);
          expect(next).not.toHaveBeenCalled();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Test adicional: Sin header de autorización
   */
  test('Property: Missing authorization header returns 401', () => {
    // Setup sin header
    delete req.headers.authorization;

    // Execute
    verifyToken(req, res, next);

    // Verify
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: {
        code: 'NO_TOKEN',
        message: 'No se proporcionó token de autenticación'
      }
    });
    expect(next).not.toHaveBeenCalled();
  });
});
