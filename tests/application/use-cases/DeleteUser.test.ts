import { DeleteUser } from '../../../src/application/use-cases/DeleteUser';
import { UserRepository } from '../../../src/domain/repositories/UserRepository';

describe('DeleteUser Use Case', () => {
  let mockRepository: jest.Mocked<UserRepository>;
  let deleteUser: DeleteUser;

  beforeEach(() => {
    mockRepository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    deleteUser = new DeleteUser(mockRepository);
  });

  it('should delete existing user and return true', async () => {
    mockRepository.delete.mockResolvedValue(true);

    const result = await deleteUser.execute('1');

    expect(mockRepository.delete).toHaveBeenCalledWith('1');
    expect(result).toBe(true);
  });

  it('should return false when user not found', async () => {
    mockRepository.delete.mockResolvedValue(false);

    const result = await deleteUser.execute('999');

    expect(mockRepository.delete).toHaveBeenCalledWith('999');
    expect(result).toBe(false);
  });

  it('should propagate repository errors', async () => {
    mockRepository.delete.mockRejectedValue(new Error('Database error'));

    await expect(deleteUser.execute('1'))
      .rejects.toThrow('Database error');
  });
});
