import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Get marketplace NFTs
 * @route   GET /api/v1/nft/marketplace
 * @access  Public
 */
export const getMarketplaceTokens = async (req: AuthRequest, res: Response) => {
  const { category, minPrice, maxPrice, page = 1, limit = 12 } = req.query;

  const where: any = {
    isActive: true,
    isForSale: true,
  };

  if (category) {
    where.tokenization = {
      assetType: category,
    };
  }

  if (minPrice || maxPrice) {
    where.salePrice = {};
    if (minPrice) where.salePrice.gte = Number(minPrice);
    if (maxPrice) where.salePrice.lte = Number(maxPrice);
  }

  const [nftTokens, total] = await Promise.all([
    prisma.nFTToken.findMany({
      where,
      include: {
        tokenization: {
          include: {
            showroom: {
              select: {
                name: true,
              },
            },
          },
        },
        currentOwner: {
          select: {
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.nFTToken.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      nftTokens,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    },
  });
};

/**
 * @desc    Get NFT by ID
 * @route   GET /api/v1/nft/:id
 * @access  Public
 */
export const getNFTById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const nftToken = await prisma.nFTToken.findUnique({
    where: { id },
    include: {
      tokenization: {
        include: {
          showroom: true,
          car: true,
        },
      },
      currentOwner: {
        select: {
          fullName: true,
          email: true,
        },
      },
      transactions: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!nftToken) {
    throw new AppError('NFT not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { nftToken },
  });
};

/**
 * @desc    Buy NFT (primary sale)
 * @route   POST /api/v1/nft/buy
 * @access  Private (Investor only)
 */
export const buyNFT = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { nftId, paymentMethod, txHash } = req.body;

  // Check investor KYC
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { investorKYC: true },
  });

  if (!user || user.kycStatus !== 'APPROVED') {
    throw new AppError('KYC verification required', 403);
  }

  // Get NFT
  const nft = await prisma.nFTToken.findUnique({
    where: { id: nftId },
    include: { tokenization: true },
  });

  if (!nft) {
    throw new AppError('NFT not found', 404);
  }

  if (!nft.isForSale) {
    throw new AppError('NFT is not for sale', 400);
  }

  if (nft.currentOwnerId) {
    throw new AppError('NFT already sold', 400);
  }

  // Create transaction
  const transaction = await prisma.tokenTransaction.create({
    data: {
      tokenId: nft.id,
      fromUserId: null,
      toUserId: userId,
      transactionType: 'PRIMARY_SALE',
      amount: nft.salePrice,
      quantity: 1,
      paymentMethod: paymentMethod || 'MIDTRANS',
      txHash: txHash || null,
      status: 'PENDING',
    },
  });

  // TODO: Process payment with Midtrans/Xendit
  // For now, just complete the transaction

  // Update NFT owner
  await prisma.nFTToken.update({
    where: { id: nftId },
    data: {
      currentOwnerId: userId,
      isForSale: false,
      salePrice: null,
      updatedAt: new Date(),
    },
  });

  // Update tokenization sold count
  await prisma.tokenization.update({
    where: { id: nft.tokenizationId },
    data: {
      tokensSold: {
        increment: 1,
      },
    },
  });

  // Update transaction status
  await prisma.tokenTransaction.update({
    where: { id: transaction.id },
    data: {
      status: 'COMPLETED',
      transactionDate: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { transaction },
  });
};

/**
 * @desc    List NFT for sale
 * @route   POST /api/v1/nft/:id/list
 * @access  Private (NFT owner)
 */
export const listNFTForSale = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const { salePrice } = req.body;

  const nft = await prisma.nFTToken.findUnique({
    where: { id },
  });

  if (!nft) {
    throw new AppError('NFT not found', 404);
  }

  if (nft.currentOwnerId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  if (nft.isForSale) {
    throw new AppError('NFT already listed for sale', 400);
  }

  await prisma.nFTToken.update({
    where: { id },
    data: {
      isForSale: true,
      salePrice: Number(salePrice),
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: 'NFT listed for sale successfully',
  });
};

/**
 * @desc    Remove NFT from sale
 * @route   DELETE /api/v1/nft/:id/listing
 * @access  Private (NFT owner)
 */
export const delistNFT = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  const nft = await prisma.nFTToken.findUnique({
    where: { id },
  });

  if (!nft) {
    throw new AppError('NFT not found', 404);
  }

  if (nft.currentOwnerId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  await prisma.nFTToken.update({
    where: { id },
    data: {
      isForSale: false,
      salePrice: null,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: 'NFT delisted successfully',
  });
};

/**
 * @desc    Buy NFT from secondary market
 * @route   POST /api/v1/nft/:id/buy-secondary
 * @access  Private (Investor only)
 */
export const buyNFTSecondary = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const { paymentMethod, txHash } = req.body;

  const nft = await prisma.nFTToken.findUnique({
    where: { id },
  });

  if (!nft) {
    throw new AppError('NFT not found', 404);
  }

  if (!nft.isForSale || !nft.salePrice) {
    throw new AppError('NFT is not for sale', 400);
  }

  if (nft.currentOwnerId === userId) {
    throw new AppError('Cannot buy your own NFT', 400);
  }

  // Create transaction
  const transaction = await prisma.tokenTransaction.create({
    data: {
      tokenId: id,
      fromUserId: nft.currentOwnerId!,
      toUserId: userId,
      transactionType: 'SECONDARY_SALE',
      amount: nft.salePrice,
      quantity: 1,
      paymentMethod: paymentMethod || 'MIDTRANS',
      txHash: txHash || null,
      status: 'COMPLETED',
      transactionDate: new Date(),
    },
  });

  // Transfer ownership
  await prisma.nFTToken.update({
    where: { id },
    data: {
      currentOwnerId: userId,
      isForSale: false,
      salePrice: null,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { transaction },
  });
};

/**
 * @desc    Transfer NFT to another user
 * @route   POST /api/v1/nft/:id/transfer
 * @access  Private (NFT owner)
 */
export const transferNFT = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const { toUserId, txHash } = req.body;

  const nft = await prisma.nFTToken.findUnique({
    where: { id },
  });

  if (!nft) {
    throw new AppError('NFT not found', 404);
  }

  if (nft.currentOwnerId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  // Create transfer transaction
  const transaction = await prisma.tokenTransaction.create({
    data: {
      tokenId: id,
      fromUserId: userId,
      toUserId,
      transactionType: 'TRANSFER',
      amount: 0,
      quantity: 1,
      paymentMethod: 'BLOCKCHAIN',
      txHash: txHash || null,
      status: 'COMPLETED',
      transactionDate: new Date(),
    },
  });

  // Transfer ownership
  await prisma.nFTToken.update({
    where: { id },
    data: {
      currentOwnerId: toUserId,
      isForSale: false,
      salePrice: null,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { transaction },
  });
};

/**
 * @desc    Get user's NFTs
 * @route   GET /api/v1/nft/user/:userId
 * @access  Private
 */
export const getUserNFTs = async (req: AuthRequest, res: Response) => {
  const { userId } = req.params;
  const currentUserId = req.user?.userId;

  // Check authorization
  if (userId !== currentUserId && req.user?.role !== 'ADMIN') {
    throw new AppError('Not authorized', 403);
  }

  const nftTokens = await prisma.nFTToken.findMany({
    where: {
      currentOwnerId: userId,
      isActive: true,
    },
    include: {
      tokenization: {
        include: {
          showroom: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    data: { nftTokens },
  });
};
