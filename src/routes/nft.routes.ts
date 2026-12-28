import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as nftController from '../controllers/nft.controller';

const router = Router();

// Public routes
// @route   GET /api/v1/nft/marketplace
// @desc    Get NFTs available in marketplace
// @access  Public
router.get('/marketplace', asyncHandler(nftController.getMarketplaceTokens));

// @route   GET /api/v1/nft/:id
// @desc    Get NFT detail
// @access  Public
router.get('/:id', asyncHandler(nftController.getNFTById));

// Protected routes
router.use(authenticate);

// @route   POST /api/v1/nft/buy
// @desc    Buy NFT (primary sale)
// @access  Private (Investor only)
router.post('/buy', authorize('INVESTOR'), asyncHandler(nftController.buyNFT));

// @route   POST /api/v1/nft/:id/list
// @desc    List NFT for sale (secondary market)
// @access  Private (NFT owner)
router.post('/:id/list', asyncHandler(nftController.listNFTForSale));

// @route   DELETE /api/v1/nft/:id/listing
// @desc    Remove NFT from sale
// @access  Private (NFT owner)
router.delete('/:id/listing', asyncHandler(nftController.delistNFT));

// @route   POST /api/v1/nft/:id/buy-secondary
// @desc    Buy NFT from secondary market
// @access  Private (Investor only)
router.post('/:id/buy-secondary', authorize('INVESTOR'), asyncHandler(nftController.buyNFTSecondary));

// @route   POST /api/v1/nft/:id/transfer
// @desc    Transfer NFT to another user
// @access  Private (NFT owner)
router.post('/:id/transfer', asyncHandler(nftController.transferNFT));

// @route   GET /api/v1/nft/user/:userId
// @desc    Get user's NFTs
// @access  Private
router.get('/user/:userId', asyncHandler(nftController.getUserNFTs));

export default router;
