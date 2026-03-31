import { Router } from 'express';
import * as workersController from '../controllers/workers.controller';

const router = Router();

router.get('/', workersController.list);
router.get('/:id', workersController.getById);

export default router;
