import { InMemoryUserRepository } from '../infrastructure/repositories/InMemoryUserRepository';
import { GetUsers } from '../application/use-cases/GetUsers';
import { GetUserById } from '../application/use-cases/GetUserById';
import { CreateUser } from '../application/use-cases/CreateUser';
import { UpdateUser } from '../application/use-cases/UpdateUser';
import { DeleteUser } from '../application/use-cases/DeleteUser';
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
  private getUserByIdUseCase = new GetUserById(this.userRepository);
  private createUserUseCase = new CreateUser(this.userRepository);
  private updateUserUseCase = new UpdateUser(this.userRepository);
  private deleteUserUseCase = new DeleteUser(this.userRepository);

  // Presentation layer
  public userController = new UserController(
    this.getUsersUseCase,
    this.createUserUseCase,
    this.updateUserUseCase,
    this.deleteUserUseCase,
    this.getUserByIdUseCase
  );

  private constructor() {}

  static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }
}
