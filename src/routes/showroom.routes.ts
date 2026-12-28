import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as showroomController from '../controllers/showroom.controller';

const router = Router();

// Public routes
// @route   GET /api/v1/showrooms
// @desc    Get all showrooms (public listing)
// @access  Public
router.get('/', asyncHandler(showroomController.getShowrooms));

// @route   GET /api/v1/showrooms/:id
// @desc    Get showroom detail
// @access  Public
router.get('/:id', asyncHandler(showroomController.getShowroomById));

// Protected routes
router.use(authenticate);

// @route   POST /api/v1/showrooms/register
// @desc    Register new showroom
// @access  Private (Showroom role)
router.post('/register', authorize('SHOWROOM'), asyncHandler(showroomController.registerShowroom));

// @route   PUT /api/v1/showrooms/:id
// @desc    Update showroom
// @access  Private (Showroom owner or Admin)
router.put('/:id', asyncHandler(showroomController.updateShowroom));

// @route   POST /api/v1/showrooms/:id/documents
// @desc    Upload showroom documents
// @access  Private (Showroom owner)
router.post('/:id/documents', authorize('SHOWROOM'), asyncHandler(showroomController.uploadDocuments));

// Admin only routes
// @route   POST /api/v1/showrooms/:id/approve
// @desc    Approve showroom
// @access  Private (Admin only)
router.post('/:id/approve', authorize('ADMIN'), asyncHandler(showroomController.approveShowroom));

// @route   POST /api/v1/showrooms/:id/reject
// @desc    Reject showroom
// @access  Private (Admin only)
router.post('/:id/reject', authorize('ADMIN'), asyncHandler(showroomController.rejectShowroom));

// @route   POST /api/v1/showrooms/:id/suspend
// @desc    Suspend showroom
// @access  Private (Admin only)
router.post('/:id/suspend', authorize('ADMIN'), asyncHandler(showroomController.suspendShowroom));

export default router;
