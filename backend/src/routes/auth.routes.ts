import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/auth.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { validate } from './validation';

const router = Router();

router.post(
  '/register',
  validate([
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('role').isIn(['buyer', 'supplier', 'manufacturer', 'worker']).withMessage('Invalid role'),
    body('phone').optional().isMobilePhone('any'),
  ]),
  authController.register,
);

router.post(
  '/login',
  validate([
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ]),
  authController.login,
);

router.post(
  '/send-otp',
  validate([body('email').isEmail().normalizeEmail().withMessage('Valid email is required')]),
  authController.sendOtp,
);

router.post(
  '/verify-otp',
  validate([
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  ]),
  authController.verifyOtp,
);

router.post(
  '/forgot-password',
  validate([body('email').isEmail().normalizeEmail().withMessage('Valid email is required')]),
  authController.forgotPassword,
);

router.post(
  '/reset-password',
  validate([
    body('token').notEmpty().withMessage('Reset token is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ]),
  authController.resetPassword,
);

router.post(
  '/refresh-token',
  validate([body('token').notEmpty().withMessage('Token is required')]),
  authController.refreshToken,
);

router.get('/me', authenticateUser, authController.getMe);

export default router;
