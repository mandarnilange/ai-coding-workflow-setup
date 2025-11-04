import { UpdateUser } from '../../../src/application/use-cases/UpdateUser';
import { UserRepository } from '../../../src/domain/repositories/UserRepository';
import { User } from '../../../src/domain/entities/User';

describe('UpdateUser Use Case', () => {
  let mockRepository: jest.Mocked<UserRepository>;
  let updateUser: UpdateUser;

  beforeEach(() => {
    mockRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    updateUser = new UpdateUser(mockRepository);
  });

  it('should update user with new name and email', async () => {
    const mockUser = new User('1', 'Updated Name', 'updated@example.com');
    mockRepository.update.mockResolvedValue(mockUser);

    const result = await updateUser.execute('1', 'Updated Name', 'updated@example.com');

    expect(mockRepository.update).toHaveBeenCalledWith('1', 'Updated Name', 'updated@example.com');
    expect(result).toEqual(mockUser);
  });

  it('should update user with only name', async () => {
    const mockUser = new User('1', 'Updated Name', 'old@example.com');
    mockRepository.update.mockResolvedValue(mockUser);

    const result = await updateUser.execute('1', 'Updated Name', undefined);

    expect(mockRepository.update).toHaveBeenCalledWith('1', 'Updated Name', undefined);
    expect(result).toEqual(mockUser);
  });

  it('should update user with only email', async () => {
    const mockUser = new User('1', 'Old Name', 'updated@example.com');
    mockRepository.update.mockResolvedValue(mockUser);

    const result = await updateUser.execute('1', undefined, 'updated@example.com');

    expect(mockRepository.update).toHaveBeenCalledWith('1', undefined, 'updated@example.com');
    expect(result).toEqual(mockUser);
  });

  it('should return null when user not found', async () => {
    mockRepository.update.mockResolvedValue(null);

    const result = await updateUser.execute('999', 'Name', 'email@example.com');

    expect(result).toBeNull();
  });

  it('should propagate validation errors from repository', async () => {
    mockRepository.update.mockRejectedValue(new Error('Invalid email format'));

    await expect(updateUser.execute('1', 'Name', 'invalid-email'))
      .rejects.toThrow('Invalid email format');
  });

  it('should propagate repository errors', async () => {
    mockRepository.update.mockRejectedValue(new Error('Database error'));

    await expect(updateUser.execute('1', 'Name', 'email@example.com'))
      .rejects.toThrow('Database error');
  });
});
