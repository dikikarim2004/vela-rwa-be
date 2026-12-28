import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as dividendController from '../controllers/dividend.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// @route   POST /api/v1/dividends
// @desc    Create dividend distribution
// @access  Private (Showroom only)
router.post('/', authorize('SHOWROOM'), asyncHandler(dividendController.createDividend));

// @route   GET /api/v1/dividends/tokenization/:tokenizationId
// @desc    Get dividends for tokenization
// @access  Private
router.get('/tokenization/:tokenizationId', asyncHandler(dividendController.getTokenizationDividends));

// @route   GET /api/v1/dividends/:id
// @desc    Get dividend detail
// @access  Private
router.get('/:id', asyncHandler(dividendController.getDividendById));

// @route   POST /api/v1/dividends/:id/calculate
// @desc    Calculate dividend distribution
// @access  Private (Showroom owner or Admin)
router.post('/:id/calculate', authorize('SHOWROOM', 'ADMIN'), asyncHandler(dividendController.calculateDividend));

// @route   POST /api/v1/dividends/:id/distribute
// @desc    Distribute dividends to investors
// @access  Private (Showroom owner or Admin)
router.post('/:id/distribute', authorize('SHOWROOM', 'ADMIN'), asyncHandler(dividendController.distributeDividend));

// @route   GET /api/v1/dividends/:id/payments
// @desc    Get dividend payments
// @access  Private
router.get('/:id/payments', asyncHandler(dividendController.getDividendPayments));

// @route   GET /api/v1/dividends/investor/:userId
// @desc    Get investor's dividends
// @access  Private (Investor or Admin)
router.get('/investor/:userId', asyncHandler(dividendController.getInvestorDividends));

// @route   PUT /api/v1/dividends/payments/:paymentId
// @desc    Update payment status
// @access  Private (Showroom or Admin)
router.put('/payments/:paymentId', authorize('SHOWROOM', 'ADMIN'), asyncHandler(dividendController.updatePaymentStatus));

export default router;
