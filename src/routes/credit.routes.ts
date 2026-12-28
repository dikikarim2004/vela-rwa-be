import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as creditController from '../controllers/credit.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// @route   POST /api/v1/credits/applications
// @desc    Submit credit application
// @access  Private (Buyer only)
router.post('/applications', authorize('BUYER'), asyncHandler(creditController.createApplication));

// @route   GET /api/v1/credits/applications
// @desc    Get credit applications (filtered by role)
// @access  Private (All roles)
router.get('/applications', asyncHandler(creditController.getApplications));

// @route   GET /api/v1/credits/applications/:id
// @desc    Get application detail
// @access  Private
router.get('/applications/:id', asyncHandler(creditController.getApplicationById));

// @route   PUT /api/v1/credits/applications/:id
// @desc    Update application
// @access  Private (Buyer owner)
router.put('/applications/:id', authorize('BUYER'), asyncHandler(creditController.updateApplication));

// @route   PUT /api/v1/credits/applications/:id/status
// @desc    Update application status
// @access  Private (Showroom or Admin)
router.put(
  '/applications/:id/status',
  authorize('SHOWROOM', 'ADMIN'),
  asyncHandler(creditController.updateApplicationStatus)
);

// @route   DELETE /api/v1/credits/applications/:id
// @desc    Cancel application
// @access  Private (Buyer owner)
router.delete('/applications/:id', authorize('BUYER'), asyncHandler(creditController.cancelApplication));

export default router;
