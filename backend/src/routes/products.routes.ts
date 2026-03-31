import { Router } from 'express';
import { body } from 'express-validator';
import * as productsController from '../controllers/products.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { authorizeRole } from '../middleware/role.middleware';
import { validate } from './validation';

const router = Router();

router.get('/', productsController.list);
router.get('/:id', productsController.getById);

router.post(
  '/',
  authenticateUser,
  authorizeRole('supplier'),
  validate([
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('price').isFloat({ gt: 0 }).withMessage('Price must be a positive number'),
    body('unit').trim().notEmpty().withMessage('Unit is required'),
    body('min_order_quantity').optional().isInt({ min: 1 }),
    body('stock').optional().isInt({ min: 0 }),
    body('images').optional().isArray(),
  ]),
  productsController.create,
);

router.put(
  '/:id',
  authenticateUser,
  authorizeRole('supplier'),
  validate([
    body('name').optional().trim().notEmpty(),
    body('description').optional().trim().notEmpty(),
    body('category').optional().trim().notEmpty(),
    body('price').optional().isFloat({ gt: 0 }),
    body('unit').optional().trim().notEmpty(),
    body('min_order_quantity').optional().isInt({ min: 1 }),
    body('stock').optional().isInt({ min: 0 }),
    body('images').optional().isArray(),
    body('is_active').optional().isBoolean(),
  ]),
  productsController.update,
);

router.delete(
  '/:id',
  authenticateUser,
  authorizeRole('supplier'),
  productsController.remove,
);

router.post(
  '/:id/reviews',
  authenticateUser,
  validate([
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim(),
  ]),
  productsController.addReview,
);

export default router;
