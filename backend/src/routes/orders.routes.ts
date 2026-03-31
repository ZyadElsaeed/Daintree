import { Router } from 'express';
import { body } from 'express-validator';
import * as ordersController from '../controllers/orders.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { validate } from './validation';

const router = Router();

router.use(authenticateUser);

router.post(
  '/',
  validate([
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.product_id').isUUID().withMessage('Valid product ID is required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('shipping_address').isObject().withMessage('Shipping address is required'),
    body('notes').optional().trim(),
  ]),
  ordersController.create,
);

router.get('/', ordersController.list);
router.get('/:id', ordersController.getById);

router.put(
  '/:id/status',
  validate([
    body('status')
      .isIn(['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
      .withMessage('Invalid order status'),
  ]),
  ordersController.updateStatus,
);

router.delete('/:id', ordersController.cancel);

export default router;
