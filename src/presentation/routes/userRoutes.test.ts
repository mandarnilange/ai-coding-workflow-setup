import { Router } from 'express';
import { createUserRoutes } from './userRoutes';
import { UserController } from '../controllers/UserController';

describe('User Routes', () => {
  let mockController: jest.Mocked<UserController>;

  beforeEach(() => {
    mockController = {
      getAll: jest.fn()
    } as any;
  });

  describe('createUserRoutes', () => {
    it('should return an Express Router instance', () => {
      // Act
      const router = createUserRoutes(mockController);

      // Assert
      expect(router).toBeDefined();
      expect(typeof router).toBe('function'); // Express Router is a function
      expect(router.stack).toBeDefined(); // Router has a stack property
    });

    it('should create GET /users route', () => {
      // Act
      const router = createUserRoutes(mockController);

      // Assert
      const routes = router.stack.map((layer: any) => ({
        method: layer.route?.stack[0]?.method,
        path: layer.route?.path
      }));

      expect(routes).toContainEqual({
        method: 'get',
        path: '/users'
      });
    });

    it('should call controller.getAll when GET /users is invoked', async () => {
      // Arrange
      const router = createUserRoutes(mockController);
      const mockRequest = {} as any;
      const mockResponse = {} as any;

      // Find the route handler
      const usersRoute = router.stack.find(
        (layer: any) => layer.route?.path === '/users'
      );
      const routeHandler = usersRoute?.route?.stack[0]?.handle;

      // Act
      const mockNext = jest.fn();
      if (routeHandler) {
        await routeHandler(mockRequest, mockResponse, mockNext);
      }

      // Assert
      expect(mockController.getAll).toHaveBeenCalledWith(mockRequest, mockResponse);
      expect(mockController.getAll).toHaveBeenCalledTimes(1);
    });

    it('should pass request and response objects to controller', async () => {
      // Arrange
      const router = createUserRoutes(mockController);
      const mockRequest = { query: { test: 'data' } } as any;
      const mockResponse = { status: jest.fn() } as any;

      // Find the route handler
      const usersRoute = router.stack.find(
        (layer: any) => layer.route?.path === '/users'
      );
      const routeHandler = usersRoute?.route?.stack[0]?.handle;

      // Act
      const mockNext = jest.fn();
      if (routeHandler) {
        await routeHandler(mockRequest, mockResponse, mockNext);
      }

      // Assert
      expect(mockController.getAll).toHaveBeenCalledWith(
        expect.objectContaining({ query: { test: 'data' } }),
        expect.objectContaining({ status: expect.any(Function) })
      );
    });

    it('should have exactly one route registered', () => {
      // Act
      const router = createUserRoutes(mockController);

      // Assert
      const routes = router.stack.filter((layer: any) => layer.route);
      expect(routes).toHaveLength(1);
    });
  });
});
