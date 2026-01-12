const { verifyEditor, verifyEditorOrOwner } = require('../middlewares/auth');

describe('Editor Middleware Tests', () => {
  let req, res, next;

  beforeEach(() => {
    req = { user: null, params: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
  });

  describe('verifyEditor', () => {
    test('should allow admin access', () => {
      req.user = { id: 1, isAdmin: true, isEditor: false };
      verifyEditor(req, res, next);
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalledWith(403);
    });

    test('should allow editor access', () => {
      req.user = { id: 1, isAdmin: false, isEditor: true };
      verifyEditor(req, res, next);
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalledWith(403);
    });

    test('should deny regular user access', () => {
      req.user = { id: 1, isAdmin: false, isEditor: false };
      verifyEditor(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });

    test('should deny unauthenticated access', () => {
      req.user = null;
      verifyEditor(req, res, next);
      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('verifyEditorOrOwner', () => {
    test('should allow admin access to any resource', () => {
      req.user = { id: 1, isAdmin: true, isEditor: false };
      req.params.id = '999';
      verifyEditorOrOwner(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    test('should allow editor access to any resource', () => {
      req.user = { id: 1, isAdmin: false, isEditor: true };
      req.params.id = '999';
      verifyEditorOrOwner(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    test('should allow owner access to own resource', () => {
      req.user = { id: 5, isAdmin: false, isEditor: false };
      req.params.id = '5';
      verifyEditorOrOwner(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    test('should deny regular user access to other resources', () => {
      req.user = { id: 5, isAdmin: false, isEditor: false };
      req.params.id = '999';
      verifyEditorOrOwner(req, res, next);
      expect(res.status).toHaveBeenCalledWith(403);
      expect(next).not.toHaveBeenCalled();
    });
  });
});
