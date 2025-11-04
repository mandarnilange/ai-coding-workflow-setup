import { User } from '../../domain/entities/User';
import { UserRepository } from '../../domain/repositories/UserRepository';

export class InMemoryUserRepository implements UserRepository {
  private users: User[];
  private nextId: number;

  constructor() {
    // Initialize with sample data
    this.users = [
      new User('1', 'Alice Smith', 'alice@example.com'),
      new User('2', 'Bob Jones', 'bob@example.com'),
      new User('3', 'Charlie Brown', 'charlie@example.com'),
      new User('4', 'Diana Prince', 'diana@example.com'),
      new User('5', 'Eve Anderson', 'eve@example.com')
    ];
    this.nextId = 6;
  }

  async findAll(): Promise<User[]> {
    return Promise.resolve([...this.users]);
  }

  async findById(id: string): Promise<User | null> {
    const user = this.users.find(u => u.id === id);
    return Promise.resolve(user || null);
  }

  async create(name: string, email: string): Promise<User> {
    // Validate input
    if (!name || name.trim() === '') {
      throw new Error('User name cannot be empty');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }

    // Create new user
    const id = String(this.nextId++);
    const newUser = new User(id, name, email);
    this.users.push(newUser);

    return Promise.resolve(newUser);
  }

  async update(id: string, name?: string, email?: string): Promise<User | null> {
    const userIndex = this.users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return Promise.resolve(null);
    }

    // Validate if values are provided
    if (name !== undefined && name.trim() === '') {
      throw new Error('User name cannot be empty');
    }

    if (email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Invalid email format');
      }
    }

    // Update user
    const currentUser = this.users[userIndex];
    const updatedUser = new User(
      id,
      name !== undefined ? name : currentUser.name,
      email !== undefined ? email : currentUser.email
    );

    this.users[userIndex] = updatedUser;
    return Promise.resolve(updatedUser);
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.users.length;
    this.users = this.users.filter(u => u.id !== id);
    return Promise.resolve(this.users.length < initialLength);
  }
}
