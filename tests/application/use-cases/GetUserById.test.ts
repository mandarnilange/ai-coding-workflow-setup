import { GetUserById } from "../../../src/application/use-cases/GetUserById";
import { UserRepository } from "../../../src/domain/repositories/UserRepository";
import { User } from "../../../src/domain/entities/User";

// Mock repository for testing
class MockUserRepository implements UserRepository {
  private users: User[] = [];

  constructor(users: User[]) {
    this.users = users;
  }

  async findAll(): Promise<User[]> {
    throw new Error("Not implemented");
  }

  async findById(id: string): Promise<User | null> {
    return this.users.find((u) => u.id === id) || null;
  }

  async create(name: string, email: string): Promise<User> {
    throw new Error("Not implemented");
  }

  async update(
    id: string,
    name?: string,
    email?: string,
  ): Promise<User | null> {
    throw new Error("Not implemented");
  }

  async delete(id: string): Promise<boolean> {
    throw new Error("Not implemented");
  }
}

describe("GetUserById Use Case", () => {
  it("should return user when found by id", async () => {
    // Arrange
    const mockUsers = [
      new User("1", "Alice Smith", "alice@example.com"),
      new User("2", "Bob Jones", "bob@example.com"),
      new User("3", "Charlie Brown", "charlie@example.com"),
    ];
    const mockRepository = new MockUserRepository(mockUsers);
    const useCase = new GetUserById(mockRepository);

    // Act
    const result = await useCase.execute("2");

    // Assert
    expect(result).not.toBeNull();
    expect(result?.id).toBe("2");
    expect(result?.name).toBe("Bob Jones");
    expect(result?.email).toBe("bob@example.com");
  });

  it("should return null when user not found", async () => {
    // Arrange
    const mockUsers = [
      new User("1", "Alice Smith", "alice@example.com"),
      new User("2", "Bob Jones", "bob@example.com"),
    ];
    const mockRepository = new MockUserRepository(mockUsers);
    const useCase = new GetUserById(mockRepository);

    // Act
    const result = await useCase.execute("999");

    // Assert
    expect(result).toBeNull();
  });

  it("should propagate repository errors", async () => {
    // Arrange
    const errorRepository: UserRepository = {
      findAll: jest.fn(),
      findById: jest
        .fn()
        .mockRejectedValue(new Error("Database connection failed")),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    const useCase = new GetUserById(errorRepository);

    // Act & Assert
    await expect(useCase.execute("1")).rejects.toThrow(
      "Database connection failed",
    );
  });
});
