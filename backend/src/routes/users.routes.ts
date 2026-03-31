import { Router } from 'express';
import { body } from 'express-validator';
import * as usersController from '../controllers/users.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';
import { validate } from './validation';

const router = Router();

router.use(authenticateUser);

router.get('/profile', usersController.getProfile);

router.put(
  '/profile',
  validate([
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('phone').optional().isMobilePhone('any').withMessage('Invalid phone number'),
  ]),
  usersController.updateProfile,
);

router.post('/avatar', upload.single('avatar'), usersController.uploadAvatar);

router.delete('/account', usersController.deleteAccount);

export default router;
