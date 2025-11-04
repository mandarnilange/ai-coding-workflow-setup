describe('User Entity', () => {
  describe('creation', () => {
    it('should create a valid user with all properties', () => {
      // Arrange
      const id = '1';
      const name = 'John Doe';
      const email = 'john@example.com';

      // Act
      const user = new User(id, name, email);

      // Assert
      expect(user.id).toBe(id);
      expect(user.name).toBe(name);
      expect(user.email).toBe(email);
    });

    it('should throw error when id is empty', () => {
      // Arrange
      const id = '';
      const name = 'John Doe';
      const email = 'john@example.com';

      // Act & Assert
      expect(() => new User(id, name, email)).toThrow('User id cannot be empty');
    });

    it('should throw error when name is empty', () => {
      // Arrange
      const id = '1';
      const name = '';
      const email = 'john@example.com';

      // Act & Assert
      expect(() => new User(id, name, email)).toThrow('User name cannot be empty');
    });

    it('should throw error when email is invalid', () => {
      // Arrange
      const id = '1';
      const name = 'John Doe';
      const email = 'invalid-email';

      // Act & Assert
      expect(() => new User(id, name, email)).toThrow('Invalid email format');
    });

    it('should accept valid email formats', () => {
      // Arrange
      const validEmails = [
        'test@example.com',
        'user.name@example.co.uk',
        'user+tag@example.com'
      ];

      // Act & Assert
      validEmails.forEach(email => {
        expect(() => new User('1', 'Test User', email)).not.toThrow();
      });
    });
  });
});

// Import will be added - this is the entity we'll create
import { User } from '../../../src/domain/entities/User';
