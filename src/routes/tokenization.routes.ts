import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as tokenizationController from '../controllers/tokenization.controller';

const router = Router();

// Public routes
// @route   GET /api/v1/tokenizations
// @desc    Get all tokenizations
// @access  Public
router.get('/', asyncHandler(tokenizationController.getTokenizations));

// @route   GET /api/v1/tokenizations/:id
// @desc    Get tokenization detail
// @access  Public
router.get('/:id', asyncHandler(tokenizationController.getTokenizationById));

// Protected routes
router.use(authenticate);

// @route   POST /api/v1/tokenizations
// @desc    Create tokenization
// @access  Private (Showroom only)
router.post('/', authorize('SHOWROOM'), asyncHandler(tokenizationController.createTokenization));

// @route   PUT /api/v1/tokenizations/:id
// @desc    Update tokenization
// @access  Private (Showroom owner)
router.put('/:id', authorize('SHOWROOM'), asyncHandler(tokenizationController.updateTokenization));

// @route   POST /api/v1/tokenizations/:id/mint
// @desc    Mint NFTs for tokenization
// @access  Private (Showroom owner or Admin)
router.post('/:id/mint', authorize('SHOWROOM', 'ADMIN'), asyncHandler(tokenizationController.mintNFTs));

// Admin only routes
// @route   POST /api/v1/tokenizations/:id/approve
// @desc    Approve tokenization
// @access  Private (Admin only)
router.post('/:id/approve', authorize('ADMIN'), asyncHandler(tokenizationController.approveTokenization));

// @route   POST /api/v1/tokenizations/:id/reject
// @desc    Reject tokenization
// @access  Private (Admin only)
router.post('/:id/reject', authorize('ADMIN'), asyncHandler(tokenizationController.rejectTokenization));

// @route   POST /api/v1/tokenizations/:id/close
// @desc    Close tokenization
// @access  Private (Admin or Showroom owner)
router.post('/:id/close', authorize('ADMIN', 'SHOWROOM'), asyncHandler(tokenizationController.closeTokenization));

export default router;
