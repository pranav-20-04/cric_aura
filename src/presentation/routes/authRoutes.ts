import { Router, Request, Response, NextFunction } from 'express';
import { AuthService } from '../../application/services/index.js';
import { validateBody } from '../middleware/index.js';
import { loginSchema, registerSchema } from '../validation/index.js';
import { HTTP_STATUS } from '../../shared/constants.js';

const router = Router();
const authService = new AuthService();

/**
 * POST /auth/register
 * Register a new user
 */
router.post(
  '/register',
  validateBody(registerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await authService.register(req.body);
      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /auth/login
 * Login with email and password
 */
router.post(
  '/login',
  validateBody(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as authRouter };
