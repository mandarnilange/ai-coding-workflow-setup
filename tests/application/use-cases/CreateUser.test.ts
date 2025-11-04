import { CreateUser } from '../../../src/application/use-cases/CreateUser';
import { UserRepository } from '../../../src/domain/repositories/UserRepository';
import { User } from '../../../src/domain/entities/User';

describe('CreateUser', () => {
  let mockRepository: jest.Mocked<UserRepository>;
  let createUser: CreateUser;

  beforeEach(() => {
    mockRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    createUser = new CreateUser(mockRepository);
  });

  it('should create a new user with valid data', async () => {
    const mockUser = new User('1', 'John Doe', 'john@example.com');
    mockRepository.create.mockResolvedValue(mockUser);

    const result = await createUser.execute('John Doe', 'john@example.com');

    expect(mockRepository.create).toHaveBeenCalledWith('John Doe', 'john@example.com');
    expect(result).toEqual(mockUser);
  });

  it('should propagate errors from repository', async () => {
    mockRepository.create.mockRejectedValue(new Error('Database error'));

    await expect(createUser.execute('John Doe', 'john@example.com'))
      .rejects.toThrow('Database error');
  });

  it('should handle invalid email format', async () => {
    mockRepository.create.mockRejectedValue(new Error('Invalid email format'));

    await expect(createUser.execute('John Doe', 'invalid-email'))
      .rejects.toThrow('Invalid email format');
  });

  it('should handle empty name', async () => {
    mockRepository.create.mockRejectedValue(new Error('User name cannot be empty'));

    await expect(createUser.execute('', 'john@example.com'))
      .rejects.toThrow('User name cannot be empty');
  });
});
