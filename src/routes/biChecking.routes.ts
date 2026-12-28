import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import { uploadDocument } from '../middleware/upload';
import * as biCheckingController from '../controllers/biChecking.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// @route   POST /api/v1/bi-checkings
// @desc    Submit BI checking
// @access  Private (Buyer only)
router.post('/', authorize('BUYER'), asyncHandler(biCheckingController.createBIChecking));

// @route   GET /api/v1/bi-checkings
// @desc    Get BI checkings (Admin sees all, buyer sees own)
// @access  Private
router.get('/', asyncHandler(biCheckingController.getBICheckings));

// @route   GET /api/v1/bi-checkings/:id
// @desc    Get BI checking detail
// @access  Private
router.get('/:id', asyncHandler(biCheckingController.getBICheckingById));

// @route   POST /api/v1/bi-checkings/:id/upload-ktp
// @desc    Upload KTP document
// @access  Private (Buyer owner)
router.post(
  '/:id/upload-ktp',
  authorize('BUYER'),
  uploadDocument,
  asyncHandler(biCheckingController.uploadKTP)
);

// Admin only routes
// @route   PUT /api/v1/bi-checkings/:id/review
// @desc    Review BI checking (approve/block)
// @access  Private (Admin only)
router.put('/:id/review', authorize('ADMIN'), asyncHandler(biCheckingController.reviewBIChecking));

export default router;
