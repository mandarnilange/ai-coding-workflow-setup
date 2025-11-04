import { Request, Response } from 'express';
import { UserController } from './UserController';
import { GetUsers } from '../../application/use-cases/GetUsers';
import { User } from '../../domain/entities/User';

// Mock GetUsers use case that implements the same interface
class MockGetUsers implements Pick<GetUsers, 'execute'> {
  constructor(private users: User[]) {}

  async execute(): Promise<User[]> {
    return this.users;
  }
}

describe('UserController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let responseJson: jest.Mock;
  let responseStatus: jest.Mock;

  beforeEach(() => {
    mockRequest = {};
    responseJson = jest.fn();
    responseStatus = jest.fn().mockReturnValue({ json: responseJson });
    mockResponse = {
      status: responseStatus,
      json: responseJson
    };
  });

  describe('getAll', () => {
    it('should return 200 with all users', async () => {
      // Arrange
      const mockUsers = [
        new User('1', 'Alice Smith', 'alice@example.com'),
        new User('2', 'Bob Jones', 'bob@example.com')
      ];
      const mockGetUsers = new MockGetUsers(mockUsers) as unknown as GetUsers;
      const controller = new UserController(mockGetUsers);

      // Act
      await controller.getAll(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(200);
      expect(responseJson).toHaveBeenCalledWith({
        success: true,
        data: mockUsers
      });
    });

    it('should return empty array when no users exist', async () => {
      // Arrange
      const mockGetUsers = new MockGetUsers([]) as unknown as GetUsers;
      const controller = new UserController(mockGetUsers);

      // Act
      await controller.getAll(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(200);
      expect(responseJson).toHaveBeenCalledWith({
        success: true,
        data: []
      });
    });

    it('should return 500 when use case throws error', async () => {
      // Arrange
      const errorGetUsers = {
        execute: jest.fn().mockRejectedValue(new Error('Database error'))
      } as unknown as GetUsers;
      const controller = new UserController(errorGetUsers);

      // Act
      await controller.getAll(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(500);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'Internal server error'
      });
    });

    it('should return users in correct JSON format', async () => {
      // Arrange
      const mockUsers = [
        new User('1', 'Test User', 'test@example.com')
      ];
      const mockGetUsers = new MockGetUsers(mockUsers) as unknown as GetUsers;
      const controller = new UserController(mockGetUsers);

      // Act
      await controller.getAll(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseJson).toHaveBeenCalledWith({
        success: true,
        data: expect.arrayContaining([
          expect.objectContaining({
            id: '1',
            name: 'Test User',
            email: 'test@example.com'
          })
        ])
      });
    });
  });
});
