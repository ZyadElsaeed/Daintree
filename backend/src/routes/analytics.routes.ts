import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { authorizeRole } from '../middleware/role.middleware';

const router = Router();

router.get(
  '/supplier',
  authenticateUser,
  authorizeRole('supplier'),
  analyticsController.getSupplierStats,
);

router.get(
  '/manufacturer',
  authenticateUser,
  authorizeRole('manufacturer'),
  analyticsController.getManufacturerStats,
);

router.get('/market-prices', authenticateUser, analyticsController.getMarketPrices);

export default router;
