import { User } from '../../domain/entities/User';
import { UserRepository } from '../../domain/repositories/UserRepository';

export class UpdateUser {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(id: string, name?: string, email?: string): Promise<User | null> {
    return await this.userRepository.update(id, name, email);
  }
}
