import { User } from '../entities/User';

export interface UserRepository {
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  create(name: string, email: string): Promise<User>;
  update(id: string, name?: string, email?: string): Promise<User | null>;
  delete(id: string): Promise<boolean>;
}
