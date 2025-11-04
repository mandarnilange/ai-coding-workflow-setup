import { Request, Response } from 'express';
import { UserController } from '../../../src/presentation/controllers/UserController';
import { GetUsers } from '../../../src/application/use-cases/GetUsers';
import { GetUserById } from '../../../src/application/use-cases/GetUserById';
import { CreateUser } from '../../../src/application/use-cases/CreateUser';
import { UpdateUser } from '../../../src/application/use-cases/UpdateUser';
import { DeleteUser } from '../../../src/application/use-cases/DeleteUser';
import { User } from '../../../src/domain/entities/User';

// Mock GetUsers use case that implements the same interface
class MockGetUsers implements Pick<GetUsers, 'execute'> {
  constructor(private users: User[]) {}

  async execute(): Promise<User[]> {
    return this.users;
  }
}

class MockCreateUser implements Pick<CreateUser, 'execute'> {
  constructor(private user: User | Error) {}

  async execute(name: string, email: string): Promise<User> {
    if (this.user instanceof Error) {
      throw this.user;
    }
    return this.user;
  }
}

class MockUpdateUser implements Pick<UpdateUser, 'execute'> {
  constructor(private result: User | null | Error) {}

  async execute(id: string, name?: string, email?: string): Promise<User | null> {
    if (this.result instanceof Error) {
      throw this.result;
    }
    return this.result;
  }
}

class MockDeleteUser implements Pick<DeleteUser, 'execute'> {
  constructor(private result: boolean | Error) {}

  async execute(id: string): Promise<boolean> {
    if (this.result instanceof Error) {
      throw this.result;
    }
    return this.result;
  }
}

class MockGetUserById implements Pick<GetUserById, 'execute'> {
  constructor(private result: User | null | Error) {}

  async execute(id: string): Promise<User | null> {
    if (this.result instanceof Error) {
      throw this.result;
    }
    return this.result;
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
    const responseSend = jest.fn();
    responseStatus = jest.fn().mockReturnValue({ json: responseJson, send: responseSend });
    mockResponse = {
      status: responseStatus,
      json: responseJson,
      send: responseSend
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

  describe('create', () => {
    it('should return 201 with created user', async () => {
      // Arrange
      const mockUser = new User('6', 'New User', 'newuser@example.com');
      const mockCreateUser = new MockCreateUser(mockUser) as unknown as CreateUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, mockCreateUser);

      mockRequest = {
        body: { name: 'New User', email: 'newuser@example.com' }
      };

      // Act
      await controller.create(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(201);
      expect(responseJson).toHaveBeenCalledWith({
        success: true,
        data: mockUser
      });
    });

    it('should return 400 when name is missing', async () => {
      // Arrange
      const mockCreateUser = {} as CreateUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, mockCreateUser);

      mockRequest = {
        body: { email: 'test@example.com' }
      };

      // Act
      await controller.create(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(400);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'Name and email are required'
      });
    });

    it('should return 400 when email is missing', async () => {
      // Arrange
      const mockCreateUser = {} as CreateUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, mockCreateUser);

      mockRequest = {
        body: { name: 'Test User' }
      };

      // Act
      await controller.create(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(400);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'Name and email are required'
      });
    });

    it('should return 500 when use case throws error', async () => {
      // Arrange
      const mockCreateUser = new MockCreateUser(new Error('Database error')) as unknown as CreateUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, mockCreateUser);

      mockRequest = {
        body: { name: 'Test User', email: 'test@example.com' }
      };

      // Act
      await controller.create(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(500);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'Internal server error'
      });
    });
  });

  describe('update', () => {
    it('should return 200 with updated user', async () => {
      // Arrange
      const mockUser = new User('1', 'Updated Name', 'updated@example.com');
      const mockUpdateUser = new MockUpdateUser(mockUser) as unknown as UpdateUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, mockUpdateUser);

      mockRequest = {
        params: { id: '1' },
        body: { name: 'Updated Name', email: 'updated@example.com' }
      };

      // Act
      await controller.update(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(200);
      expect(responseJson).toHaveBeenCalledWith({
        success: true,
        data: mockUser
      });
    });

    it('should return 404 when user not found', async () => {
      // Arrange
      const mockUpdateUser = new MockUpdateUser(null) as unknown as UpdateUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, mockUpdateUser);

      mockRequest = {
        params: { id: '999' },
        body: { name: 'Test' }
      };

      // Act
      await controller.update(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(404);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'User not found'
      });
    });

    it('should return 500 when use case throws error', async () => {
      // Arrange
      const mockUpdateUser = new MockUpdateUser(new Error('Database error')) as unknown as UpdateUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, mockUpdateUser);

      mockRequest = {
        params: { id: '1' },
        body: { name: 'Test' }
      };

      // Act
      await controller.update(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(500);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'Internal server error'
      });
    });
  });

  describe('delete', () => {
    it('should return 204 when user deleted successfully', async () => {
      // Arrange
      const mockDeleteUser = new MockDeleteUser(true) as unknown as DeleteUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, undefined, mockDeleteUser);

      mockRequest = {
        params: { id: '1' }
      };

      // Act
      await controller.delete(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(204);
      expect(responseStatus().send).toHaveBeenCalled();
    });

    it('should return 404 when user not found', async () => {
      // Arrange
      const mockDeleteUser = new MockDeleteUser(false) as unknown as DeleteUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, undefined, mockDeleteUser);

      mockRequest = {
        params: { id: '999' }
      };

      // Act
      await controller.delete(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(404);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'User not found'
      });
    });

    it('should return 500 when use case throws error', async () => {
      // Arrange
      const mockDeleteUser = new MockDeleteUser(new Error('Database error')) as unknown as DeleteUser;
      const mockGetUsers = {} as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, undefined, mockDeleteUser);

      mockRequest = {
        params: { id: '1' }
      };

      // Act
      await controller.delete(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(500);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'Internal server error'
      });
    });
  });

  describe('getById', () => {
    it('should return 200 with user when found', async () => {
      // Arrange
      const mockUser = new User('1', 'Alice Smith', 'alice@example.com');
      const mockGetUserById = new MockGetUserById(mockUser) as unknown as GetUserById;
      const mockGetUsers = new MockGetUsers([]) as unknown as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, undefined, undefined, mockGetUserById);

      mockRequest = {
        params: { id: '1' }
      };

      // Act
      await controller.getById(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(200);
      expect(responseJson).toHaveBeenCalledWith({
        success: true,
        data: mockUser
      });
    });

    it('should return 404 when user not found', async () => {
      // Arrange
      const mockGetUserById = new MockGetUserById(null) as unknown as GetUserById;
      const mockGetUsers = new MockGetUsers([]) as unknown as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, undefined, undefined, mockGetUserById);

      mockRequest = {
        params: { id: '999' }
      };

      // Act
      await controller.getById(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(404);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'User not found'
      });
    });

    it('should return 500 when use case throws error', async () => {
      // Arrange
      const mockGetUserById = new MockGetUserById(new Error('Database error')) as unknown as GetUserById;
      const mockGetUsers = new MockGetUsers([]) as unknown as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, undefined, undefined, mockGetUserById);

      mockRequest = {
        params: { id: '1' }
      };

      // Act
      await controller.getById(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseStatus).toHaveBeenCalledWith(500);
      expect(responseJson).toHaveBeenCalledWith({
        success: false,
        error: 'Internal server error'
      });
    });

    it('should return user in correct JSON format', async () => {
      // Arrange
      const mockUser = new User('123', 'Test User', 'test@example.com');
      const mockGetUserById = new MockGetUserById(mockUser) as unknown as GetUserById;
      const mockGetUsers = new MockGetUsers([]) as unknown as GetUsers;
      const controller = new UserController(mockGetUsers, undefined, undefined, undefined, mockGetUserById);

      mockRequest = {
        params: { id: '123' }
      };

      // Act
      await controller.getById(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(responseJson).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          id: '123',
          name: 'Test User',
          email: 'test@example.com'
        })
      });
    });
  });
});
