import { Router } from 'express';
import { UserController } from '../controllers/UserController';

export function createUserRoutes(userController: UserController): Router {
  const router = Router();

  router.get('/users', (req, res) => userController.getAll(req, res));

  return router;
}
