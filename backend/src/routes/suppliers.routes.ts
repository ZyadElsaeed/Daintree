import { Router } from 'express';
import { body } from 'express-validator';
import * as suppliersController from '../controllers/suppliers.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { authorizeRole } from '../middleware/role.middleware';
import { validate } from './validation';

const router = Router();

router.get('/', suppliersController.list);
router.get('/:id', suppliersController.getById);
router.get('/:id/products', suppliersController.getProducts);
router.get('/:id/reviews', suppliersController.getReviews);

router.post(
  '/profile',
  authenticateUser,
  authorizeRole('supplier'),
  validate([
    body('company_name').trim().notEmpty().withMessage('Company name is required'),
    body('description').optional().trim(),
    body('address').optional().trim(),
    body('city').optional().trim(),
    body('country').optional().trim(),
  ]),
  suppliersController.createProfile,
);

router.put(
  '/profile',
  authenticateUser,
  authorizeRole('supplier'),
  validate([
    body('company_name').optional().trim().notEmpty().withMessage('Company name cannot be empty'),
    body('description').optional().trim(),
    body('address').optional().trim(),
    body('city').optional().trim(),
    body('country').optional().trim(),
  ]),
  suppliersController.updateProfile,
);

export default router;
