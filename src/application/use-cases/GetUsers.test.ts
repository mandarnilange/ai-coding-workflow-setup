import { GetUsers } from './GetUsers';
import { UserRepository } from '../../domain/repositories/UserRepository';
import { User } from '../../domain/entities/User';

// Mock repository for testing
class MockUserRepository implements UserRepository {
  private users: User[] = [];

  constructor(users: User[]) {
    this.users = users;
  }

  async findAll(): Promise<User[]> {
    return this.users;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find(u => u.id === id) || null;
  }
}

describe('GetUsers Use Case', () => {
  it('should return all users from repository', async () => {
    // Arrange
    const mockUsers = [
      new User('1', 'Alice Smith', 'alice@example.com'),
      new User('2', 'Bob Jones', 'bob@example.com'),
      new User('3', 'Charlie Brown', 'charlie@example.com')
    ];
    const mockRepository = new MockUserRepository(mockUsers);
    const useCase = new GetUsers(mockRepository);

    // Act
    const result = await useCase.execute();

    // Assert
    expect(result).toHaveLength(3);
    expect(result[0].id).toBe('1');
    expect(result[0].name).toBe('Alice Smith');
    expect(result[1].id).toBe('2');
    expect(result[2].id).toBe('3');
  });

  it('should return empty array when no users exist', async () => {
    // Arrange
    const mockRepository = new MockUserRepository([]);
    const useCase = new GetUsers(mockRepository);

    // Act
    const result = await useCase.execute();

    // Assert
    expect(result).toHaveLength(0);
    expect(result).toEqual([]);
  });

  it('should propagate repository errors', async () => {
    // Arrange
    const errorRepository: UserRepository = {
      findAll: jest.fn().mockRejectedValue(new Error('Database connection failed')),
      findById: jest.fn()
    };
    const useCase = new GetUsers(errorRepository);

    // Act & Assert
    await expect(useCase.execute()).rejects.toThrow('Database connection failed');
  });
});
