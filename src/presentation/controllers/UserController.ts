import { Request, Response } from "express";
import { GetUsers } from "../../application/use-cases/GetUsers";
import { GetUserById } from "../../application/use-cases/GetUserById";
import { CreateUser } from "../../application/use-cases/CreateUser";
import { UpdateUser } from "../../application/use-cases/UpdateUser";
import { DeleteUser } from "../../application/use-cases/DeleteUser";

export class UserController {
  constructor(
    private readonly getUsersUseCase: GetUsers,
    private readonly createUserUseCase?: CreateUser,
    private readonly updateUserUseCase?: UpdateUser,
    private readonly deleteUserUseCase?: DeleteUser,
    private readonly getUserByIdUseCase?: GetUserById,
  ) {}

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const users = await this.getUsersUseCase.execute();
      res.status(200).json({
        success: true,
        data: users,
      });
    } catch (error: unknown) {
      res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        res.status(400).json({
          success: false,
          error: "Name and email are required",
        });
        return;
      }

      const user = await this.createUserUseCase!.execute(name, email);
      res.status(201).json({
        success: true,
        data: user,
      });
    } catch (error: unknown) {
      res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, email } = req.body;

      const user = await this.updateUserUseCase!.execute(id, name, email);

      if (!user) {
        res.status(404).json({
          success: false,
          error: "User not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error: unknown) {
      res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const deleted = await this.deleteUserUseCase!.execute(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: "User not found",
        });
        return;
      }

      res.status(204).send();
    } catch (error: unknown) {
      res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const user = await this.getUserByIdUseCase!.execute(id);

      if (!user) {
        res.status(404).json({
          success: false,
          error: "User not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error: unknown) {
      res.status(500).json({
        success: false,
        error: "Internal server error",
      });
    }
  }
}
