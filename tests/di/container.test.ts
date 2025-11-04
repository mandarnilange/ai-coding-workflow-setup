import { Container } from '../../src/di/container';
import { UserController } from '../../src/presentation/controllers/UserController';

describe('Dependency Injection Container', () => {
  describe('Singleton Pattern', () => {
    it('should return the same instance on multiple calls', () => {
      // Arrange & Act
      const instance1 = Container.getInstance();
      const instance2 = Container.getInstance();

      // Assert
      expect(instance1).toBe(instance2);
      expect(instance1).toBeInstanceOf(Container);
    });

    it('should initialize container instance only once', () => {
      // Arrange & Act
      const instance1 = Container.getInstance();
      const instance2 = Container.getInstance();
      const instance3 = Container.getInstance();

      // Assert
      expect(instance1).toBe(instance2);
      expect(instance2).toBe(instance3);
    });
  });

  describe('Dependency Wiring', () => {
    it('should provide a fully wired UserController', () => {
      // Arrange
      const container = Container.getInstance();

      // Act
      const controller = container.userController;

      // Assert
      expect(controller).toBeDefined();
      expect(controller).toBeInstanceOf(UserController);
    });

    it('should wire dependencies through all layers', async () => {
      // Arrange
      const container = Container.getInstance();
      const controller = container.userController;

      // Create mock request and response
      const mockRequest = {} as any;
      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      // Act
      await controller.getAll(mockRequest, mockResponse);

      // Assert - Verify the entire dependency chain works
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            name: expect.any(String),
            email: expect.any(String)
          })
        ])
      });
    });

    it('should return users from repository through complete chain', async () => {
      // Arrange
      const container = Container.getInstance();
      const controller = container.userController;
      const mockRequest = {} as any;
      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      } as any;

      // Act
      await controller.getAll(mockRequest, mockResponse);

      // Assert
      const responseData = mockResponse.json.mock.calls[0][0];
      expect(responseData.success).toBe(true);
      expect(responseData.data).toHaveLength(5); // InMemoryRepository has 5 users
      expect(responseData.data[0].name).toBe('Alice Smith');
    });
  });
});
