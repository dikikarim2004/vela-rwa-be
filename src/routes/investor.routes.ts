import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as investorController from '../controllers/investor.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// @route   POST /api/v1/investors/kyc
// @desc    Submit KYC verification
// @access  Private (Investor only)
router.post('/kyc', authorize('INVESTOR'), asyncHandler(investorController.submitKYC));

// @route   GET /api/v1/investors/kyc
// @desc    Get KYC status
// @access  Private (Investor only)
router.get('/kyc', authorize('INVESTOR'), asyncHandler(investorController.getKYCStatus));

// @route   GET /api/v1/investors/portfolio
// @desc    Get investor portfolio
// @access  Private (Investor only)
router.get('/portfolio', authorize('INVESTOR'), asyncHandler(investorController.getPortfolio));

// @route   GET /api/v1/investors/transactions
// @desc    Get investor transactions
// @access  Private (Investor only)
router.get('/transactions', authorize('INVESTOR'), asyncHandler(investorController.getTransactions));

// @route   POST /api/v1/investors/wallet
// @desc    Connect wallet
// @access  Private (Investor only)
router.post('/wallet', authorize('INVESTOR'), asyncHandler(investorController.connectWallet));

// @route   GET /api/v1/investors/wallet
// @desc    Get wallet info
// @access  Private (Investor only)
router.get('/wallet', authorize('INVESTOR'), asyncHandler(investorController.getWallet));

// @route   DELETE /api/v1/investors/wallet
// @desc    Disconnect wallet
// @access  Private (Investor only)
router.delete('/wallet', authorize('INVESTOR'), asyncHandler(investorController.disconnectWallet));

// Admin routes
// @route   GET /api/v1/investors/kyc/pending
// @desc    Get pending KYC verifications
// @access  Private (Admin only)
router.get('/kyc/pending', authorize('ADMIN'), asyncHandler(investorController.getPendingKYCs));

// @route   PUT /api/v1/investors/kyc/:id
// @desc    Review KYC
// @access  Private (Admin only)
router.put('/kyc/:id', authorize('ADMIN'), asyncHandler(investorController.reviewKYC));

export default router;
