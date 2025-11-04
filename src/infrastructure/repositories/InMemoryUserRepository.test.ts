import { InMemoryUserRepository } from './InMemoryUserRepository';

describe('InMemoryUserRepository', () => {
  let repository: InMemoryUserRepository;

  beforeEach(() => {
    repository = new InMemoryUserRepository();
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      // Act
      const users = await repository.findAll();

      // Assert
      expect(users).toBeDefined();
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
    });

    it('should return users with valid properties', async () => {
      // Act
      const users = await repository.findAll();

      // Assert
      users.forEach(user => {
        expect(user.id).toBeDefined();
        expect(user.name).toBeDefined();
        expect(user.email).toBeDefined();
        expect(user.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      });
    });

    it('should return at least 3 sample users', async () => {
      // Act
      const users = await repository.findAll();

      // Assert
      expect(users.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('findById', () => {
    it('should return user when id exists', async () => {
      // Arrange
      const allUsers = await repository.findAll();
      const existingId = allUsers[0].id;

      // Act
      const user = await repository.findById(existingId);

      // Assert
      expect(user).not.toBeNull();
      expect(user?.id).toBe(existingId);
    });

    it('should return null when id does not exist', async () => {
      // Act
      const user = await repository.findById('non-existent-id');

      // Assert
      expect(user).toBeNull();
    });

    it('should return user with all properties', async () => {
      // Arrange
      const allUsers = await repository.findAll();
      const existingId = allUsers[0].id;

      // Act
      const user = await repository.findById(existingId);

      // Assert
      expect(user?.id).toBeDefined();
      expect(user?.name).toBeDefined();
      expect(user?.email).toBeDefined();
    });
  });
});
