import { Router } from 'express';
import { body } from 'express-validator';
import * as jobsController from '../controllers/jobs.controller';
import { authenticateUser } from '../middleware/auth.middleware';
import { authorizeRole } from '../middleware/role.middleware';
import { validate } from './validation';

const router = Router();

router.get('/', jobsController.list);
router.get('/:id', jobsController.getById);

router.post(
  '/',
  authenticateUser,
  authorizeRole('manufacturer'),
  validate([
    body('title').trim().notEmpty().withMessage('Job title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('salary_min').optional().isFloat({ min: 0 }),
    body('salary_max').optional().isFloat({ min: 0 }),
    body('job_type')
      .isIn(['full-time', 'part-time', 'contract', 'temporary'])
      .withMessage('Invalid job type'),
    body('requirements').optional().isArray(),
  ]),
  jobsController.create,
);

router.put(
  '/:id',
  authenticateUser,
  authorizeRole('manufacturer'),
  validate([
    body('title').optional().trim().notEmpty(),
    body('description').optional().trim().notEmpty(),
    body('category').optional().trim().notEmpty(),
    body('location').optional().trim().notEmpty(),
    body('salary_min').optional().isFloat({ min: 0 }),
    body('salary_max').optional().isFloat({ min: 0 }),
    body('job_type').optional().isIn(['full-time', 'part-time', 'contract', 'temporary']),
    body('requirements').optional().isArray(),
    body('is_active').optional().isBoolean(),
  ]),
  jobsController.update,
);

router.delete(
  '/:id',
  authenticateUser,
  authorizeRole('manufacturer'),
  jobsController.remove,
);

router.post(
  '/:id/apply',
  authenticateUser,
  authorizeRole('worker'),
  validate([
    body('cover_letter').optional().trim(),
    body('resume_url').optional().isURL(),
  ]),
  jobsController.apply,
);

router.get(
  '/:id/applications',
  authenticateUser,
  authorizeRole('manufacturer'),
  jobsController.getApplications,
);

router.put(
  '/:id/applications/:appId',
  authenticateUser,
  authorizeRole('manufacturer'),
  validate([
    body('status')
      .isIn(['reviewed', 'accepted', 'rejected'])
      .withMessage('Invalid application status'),
  ]),
  jobsController.updateApplication,
);

export default router;
