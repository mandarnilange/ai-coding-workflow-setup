import { User } from '../../domain/entities/User';
import { UserRepository } from '../../domain/repositories/UserRepository';

export class InMemoryUserRepository implements UserRepository {
  private users: User[];

  constructor() {
    // Initialize with sample data
    this.users = [
      new User('1', 'Alice Smith', 'alice@example.com'),
      new User('2', 'Bob Jones', 'bob@example.com'),
      new User('3', 'Charlie Brown', 'charlie@example.com'),
      new User('4', 'Diana Prince', 'diana@example.com'),
      new User('5', 'Eve Anderson', 'eve@example.com')
    ];
  }

  async findAll(): Promise<User[]> {
    return Promise.resolve([...this.users]);
  }

  async findById(id: string): Promise<User | null> {
    const user = this.users.find(u => u.id === id);
    return Promise.resolve(user || null);
  }
}
