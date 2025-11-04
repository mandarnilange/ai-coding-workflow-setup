import { Request, Response } from 'express';
import { GetUsers } from '../../application/use-cases/GetUsers';

export class UserController {
  constructor(private readonly getUsersUseCase: GetUsers) {}

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const users = await this.getUsersUseCase.execute();
      res.status(200).json({
        success: true,
        data: users
      });
    } catch (error: unknown) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }
}
