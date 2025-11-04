import { InMemoryUserRepository } from '../../../src/infrastructure/repositories/InMemoryUserRepository';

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

  describe('create', () => {
    it('should create a new user with valid data', async () => {
      // Arrange
      const initialCount = (await repository.findAll()).length;

      // Act
      const newUser = await repository.create('New User', 'newuser@example.com');

      // Assert
      expect(newUser.id).toBeDefined();
      expect(newUser.name).toBe('New User');
      expect(newUser.email).toBe('newuser@example.com');

      const allUsers = await repository.findAll();
      expect(allUsers.length).toBe(initialCount + 1);
    });

    it('should auto-generate unique ID for new user', async () => {
      // Act
      const user1 = await repository.create('User 1', 'user1@example.com');
      const user2 = await repository.create('User 2', 'user2@example.com');

      // Assert
      expect(user1.id).not.toBe(user2.id);
    });

    it('should throw error for invalid email format', async () => {
      // Act & Assert
      await expect(repository.create('User', 'invalid-email'))
        .rejects.toThrow('Invalid email format');
    });

    it('should throw error for empty name', async () => {
      // Act & Assert
      await expect(repository.create('', 'user@example.com'))
        .rejects.toThrow('User name cannot be empty');
    });
  });

  describe('update', () => {
    it('should update user with new name and email', async () => {
      // Arrange
      const existingUser = (await repository.findAll())[0];

      // Act
      const updated = await repository.update(existingUser.id, 'Updated Name', 'updated@example.com');

      // Assert
      expect(updated).not.toBeNull();
      expect(updated?.name).toBe('Updated Name');
      expect(updated?.email).toBe('updated@example.com');
    });

    it('should update only name when email not provided', async () => {
      // Arrange
      const existingUser = (await repository.findAll())[0];
      const originalEmail = existingUser.email;

      // Act
      const updated = await repository.update(existingUser.id, 'New Name', undefined);

      // Assert
      expect(updated).not.toBeNull();
      expect(updated?.name).toBe('New Name');
      expect(updated?.email).toBe(originalEmail);
    });

    it('should update only email when name not provided', async () => {
      // Arrange
      const existingUser = (await repository.findAll())[0];
      const originalName = existingUser.name;

      // Act
      const updated = await repository.update(existingUser.id, undefined, 'newemail@example.com');

      // Assert
      expect(updated).not.toBeNull();
      expect(updated?.name).toBe(originalName);
      expect(updated?.email).toBe('newemail@example.com');
    });

    it('should return null when user not found', async () => {
      // Act
      const result = await repository.update('non-existent-id', 'Name', 'email@example.com');

      // Assert
      expect(result).toBeNull();
    });

    it('should throw error for invalid email format', async () => {
      // Arrange
      const existingUser = (await repository.findAll())[0];

      // Act & Assert
      await expect(repository.update(existingUser.id, 'Name', 'invalid-email'))
        .rejects.toThrow('Invalid email format');
    });

    it('should throw error for empty name', async () => {
      // Arrange
      const existingUser = (await repository.findAll())[0];

      // Act & Assert
      await expect(repository.update(existingUser.id, '', 'email@example.com'))
        .rejects.toThrow('User name cannot be empty');
    });
  });

  describe('delete', () => {
    it('should delete existing user and return true', async () => {
      // Arrange
      const existingUser = (await repository.findAll())[0];
      const initialCount = (await repository.findAll()).length;

      // Act
      const result = await repository.delete(existingUser.id);

      // Assert
      expect(result).toBe(true);
      const allUsers = await repository.findAll();
      expect(allUsers.length).toBe(initialCount - 1);

      const deletedUser = await repository.findById(existingUser.id);
      expect(deletedUser).toBeNull();
    });

    it('should return false when user not found', async () => {
      // Act
      const result = await repository.delete('non-existent-id');

      // Assert
      expect(result).toBe(false);
    });

    it('should not affect other users when deleting one', async () => {
      // Arrange
      const allUsers = await repository.findAll();
      const userToDelete = allUsers[0];
      const otherUser = allUsers[1];

      // Act
      await repository.delete(userToDelete.id);

      // Assert
      const remainingUser = await repository.findById(otherUser.id);
      expect(remainingUser).not.toBeNull();
      expect(remainingUser?.id).toBe(otherUser.id);
    });
  });
});
