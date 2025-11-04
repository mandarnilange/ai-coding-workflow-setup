import { InMemoryUserRepository } from '../infrastructure/repositories/InMemoryUserRepository';
import { GetUsers } from '../application/use-cases/GetUsers';
import { UserController } from '../presentation/controllers/UserController';

/**
 * Dependency Injection Container
 * Wires up all dependencies following clean architecture principles
 */
export class Container {
  private static instance: Container;

  // Infrastructure layer
  private userRepository = new InMemoryUserRepository();

  // Application layer
  private getUsersUseCase = new GetUsers(this.userRepository);

  // Presentation layer
  public userController = new UserController(this.getUsersUseCase);

  private constructor() {}

  static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }
}
