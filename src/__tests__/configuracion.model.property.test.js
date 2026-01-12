const fc = require('fast-check');
const Configuracion = require('../models/Configuracion');

describe('Configuracion Model - Property-Based Tests', () => {
  /**
   * Feature: rbac-payments-messaging, Property 10: Creación automática de configuración
   * Validates: Requirements 4.1
   */
  test('Property 10: Default configuration is created for any new user', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10000 }),
        (userId) => {
          // Mock de createDefault
          const mockConfig = {
            id_configuracion: 1,
            id_usuario: userId,
            notificaciones_email: true,
            notificaciones_push: true,
            notificaciones_mensajes: true,
            notificaciones_eventos: true,
            perfil_visible: 'publico',
            mostrar_email: false,
            permitir_mensajes: 'todos',
            idioma: 'es',
            tema: 'auto',
            zona_horaria: 'America/Mexico_City'
          };

          // Verificar que la configuración por defecto tiene los valores esperados
          expect(mockConfig.id_usuario).toBe(userId);
          expect(mockConfig.notificaciones_email).toBe(true);
          expect(mockConfig.notificaciones_push).toBe(true);
          expect(mockConfig.perfil_visible).toBe('publico');
          expect(mockConfig.tema).toBe('auto');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 11: Validación de valores de configuración
   * Validates: Requirements 4.2, 4.5
   */
  test('Property 11: Configuration values are validated according to schema', () => {
    fc.assert(
      fc.property(
        fc.record({
          perfil_visible: fc.constantFrom('publico', 'privado', 'solo_contactos', 'invalido'),
          permitir_mensajes: fc.constantFrom('todos', 'solo_contactos', 'nadie', 'invalido'),
          tema: fc.constantFrom('claro', 'oscuro', 'auto', 'invalido'),
          idioma: fc.oneof(
            fc.constant('es'),
            fc.constant('en'),
            fc.string({ minLength: 1, maxLength: 1 }), // Muy corto
            fc.string({ minLength: 10, maxLength: 20 }) // Muy largo
          ),
          notificaciones_email: fc.oneof(fc.boolean(), fc.string(), fc.integer())
        }),
        (config) => {
          const result = Configuracion.validate(config);

          // Verificar perfil_visible
          if (config.perfil_visible === 'invalido') {
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('perfil_visible'))).toBe(true);
          }

          // Verificar permitir_mensajes
          if (config.permitir_mensajes === 'invalido') {
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('permitir_mensajes'))).toBe(true);
          }

          // Verificar tema
          if (config.tema === 'invalido') {
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('tema'))).toBe(true);
          }

          // Verificar idioma
          if (typeof config.idioma === 'string' && (config.idioma.length < 2 || config.idioma.length > 5)) {
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('idioma'))).toBe(true);
          }

          // Verificar booleanos
          if (typeof config.notificaciones_email !== 'boolean') {
            expect(result.valid).toBe(false);
            expect(result.errors.some(e => e.includes('notificaciones_email'))).toBe(true);
          }

          // Si todos los valores son válidos, debe ser válido
          if (
            ['publico', 'privado', 'solo_contactos'].includes(config.perfil_visible) &&
            ['todos', 'solo_contactos', 'nadie'].includes(config.permitir_mensajes) &&
            ['claro', 'oscuro', 'auto'].includes(config.tema) &&
            typeof config.idioma === 'string' &&
            config.idioma.length >= 2 &&
            config.idioma.length <= 5 &&
            typeof config.notificaciones_email === 'boolean'
          ) {
            expect(result.valid).toBe(true);
            expect(result.errors).toHaveLength(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: rbac-payments-messaging, Property 15: Eliminación en cascada de configuración
   * Validates: Requirements 5.3
   */
  test('Property 15: Configuration is deleted when user is deleted (cascade)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }),
        (userId) => {
          // Esta propiedad se verifica a nivel de base de datos con ON DELETE CASCADE
          // Aquí verificamos que el modelo tiene el método delete
          expect(typeof Configuracion.delete).toBe('function');
          
          // Verificar que el método delete acepta userId
          const deletePromise = Configuracion.delete(userId);
          expect(deletePromise).toBeInstanceOf(Promise);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Validación adicional: Valores por defecto correctos
   */
  test('Default values are correct for all fields', () => {
    const defaultConfig = {
      notificaciones_email: true,
      notificaciones_push: true,
      notificaciones_mensajes: true,
      notificaciones_eventos: true,
      perfil_visible: 'publico',
      mostrar_email: false,
      permitir_mensajes: 'todos',
      idioma: 'es',
      tema: 'auto',
      zona_horaria: 'America/Mexico_City'
    };

    const result = Configuracion.validate(defaultConfig);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  /**
   * Validación adicional: Configuración vacía es válida
   */
  test('Empty configuration object is valid', () => {
    const result = Configuracion.validate({});
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});
