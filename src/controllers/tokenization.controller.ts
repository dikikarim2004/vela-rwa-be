import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Get all tokenizations
 * @route   GET /api/v1/tokenizations
 * @access  Public
 */
export const getTokenizations = async (req: AuthRequest, res: Response) => {
  const { category, status, search, page = 1, limit = 12 } = req.query;

  const where: any = {};

  if (category) {
    where.assetType = category;
  }

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { assetName: { contains: search as string, mode: 'insensitive' } },
      { description: { contains: search as string, mode: 'insensitive' } },
    ];
  }

  const [tokenizations, total] = await Promise.all([
    prisma.tokenization.findMany({
      where,
      include: {
        showroom: {
          select: {
            name: true,
          },
        },
        car: {
          select: {
            brand: true,
            model: true,
            year: true,
            images: true,
          },
        },
        _count: {
          select: {
            nftTokens: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.tokenization.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      tokenizations,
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
 * @desc    Get tokenization by ID
 * @route   GET /api/v1/tokenizations/:id
 * @access  Public
 */
export const getTokenizationById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const tokenization = await prisma.tokenization.findUnique({
    where: { id },
    include: {
      showroom: {
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
            },
          },
        },
      },
      car: true,
      nftTokens: {
        include: {
          currentOwner: {
            select: {
              fullName: true,
            },
          },
        },
      },
      dividends: {
        orderBy: { periodStart: 'desc' },
        take: 5,
      },
    },
  });

  if (!tokenization) {
    throw new AppError('Tokenization not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { tokenization },
  });
};

/**
 * @desc    Create tokenization
 * @route   POST /api/v1/tokenizations
 * @access  Private (Showroom only)
 */
export const createTokenization = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const {
    carId,
    assetName,
    assetType,
    description,
    totalValue,
    totalTokens,
    tokenPrice,
    expectedROI,
    duration,
    imageUrl,
    documents,
  } = req.body;

  // Get showroom
  const showroom = await prisma.showroom.findUnique({
    where: { userId },
  });

  if (!showroom) {
    throw new AppError('Showroom not found', 404);
  }

  if (showroom.status !== 'APPROVED') {
    throw new AppError('Showroom must be approved', 403);
  }

  // Check if car exists (if provided)
  if (carId) {
    const car = await prisma.car.findUnique({
      where: { id: carId },
    });

    if (!car || car.showroomId !== showroom.id) {
      throw new AppError('Car not found or not owned by showroom', 404);
    }
  }

  const tokenization = await prisma.tokenization.create({
    data: {
      showroomId: showroom.id,
      carId: carId || null,
      assetName,
      assetType,
      description: description || null,
      totalValue: Number(totalValue),
      totalTokens: Number(totalTokens),
      tokensSold: 0,
      tokenPrice: Number(tokenPrice),
      expectedROI: Number(expectedROI),
      duration: Number(duration),
      imageUrl: imageUrl || null,
      documents: documents || null,
      status: 'DRAFT',
    },
  });

  res.status(201).json({
    success: true,
    data: { tokenization },
  });
};

/**
 * @desc    Update tokenization
 * @route   PUT /api/v1/tokenizations/:id
 * @access  Private (Showroom owner)
 */
export const updateTokenization = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  const tokenization = await prisma.tokenization.findUnique({
    where: { id },
    include: { showroom: true },
  });

  if (!tokenization) {
    throw new AppError('Tokenization not found', 404);
  }

  if (tokenization.showroom.userId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  if (tokenization.status !== 'DRAFT' && tokenization.status !== 'PENDING') {
    throw new AppError('Cannot update tokenization in current status', 400);
  }

  const updatedTokenization = await prisma.tokenization.update({
    where: { id },
    data: {
      ...req.body,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { tokenization: updatedTokenization },
  });
};

/**
 * @desc    Mint NFTs for tokenization
 * @route   POST /api/v1/tokenizations/:id/mint
 * @access  Private (Showroom owner or Admin)
 */
export const mintNFTs = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { contractAddress, metadataUri } = req.body;

  const tokenization = await prisma.tokenization.findUnique({
    where: { id },
  });

  if (!tokenization) {
    throw new AppError('Tokenization not found', 404);
  }

  if (tokenization.status !== 'APPROVED') {
    throw new AppError('Tokenization must be approved before minting', 400);
  }

  // TODO: Implement blockchain minting logic
  // For now, just create NFT records

  const nftTokens = [];
  for (let i = 0; i < tokenization.totalTokens; i++) {
    const nft = await prisma.nFTToken.create({
      data: {
        tokenizationId: id,
        tokenNumber: i + 1,
        contractAddress: contractAddress || '',
        tokenId: `${id}-${i + 1}`,
        metadataUri: metadataUri || '',
        currentOwnerId: null,
        isForSale: true,
        salePrice: tokenization.tokenPrice,
        isActive: true,
      },
    });
    nftTokens.push(nft);
  }

  // Update tokenization status
  await prisma.tokenization.update({
    where: { id },
    data: {
      status: 'ACTIVE',
      startDate: new Date(),
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: {
      tokenization,
      nftTokens: nftTokens.length,
    },
  });
};

/**
 * @desc    Approve tokenization
 * @route   POST /api/v1/tokenizations/:id/approve
 * @access  Private (Admin only)
 */
export const approveTokenization = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const tokenization = await prisma.tokenization.update({
    where: { id },
    data: {
      status: 'APPROVED',
      updatedAt: new Date(),
    },
  });

  // TODO: Send notification to showroom

  res.status(200).json({
    success: true,
    data: { tokenization },
  });
};

/**
 * @desc    Reject tokenization
 * @route   POST /api/v1/tokenizations/:id/reject
 * @access  Private (Admin only)
 */
export const rejectTokenization = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;

  const tokenization = await prisma.tokenization.update({
    where: { id },
    data: {
      status: 'REJECTED',
      rejectionReason: reason || null,
      updatedAt: new Date(),
    },
  });

  // TODO: Send notification to showroom

  res.status(200).json({
    success: true,
    data: { tokenization },
  });
};

/**
 * @desc    Close tokenization
 * @route   POST /api/v1/tokenizations/:id/close
 * @access  Private (Admin or Showroom owner)
 */
export const closeTokenization = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const tokenization = await prisma.tokenization.update({
    where: { id },
    data: {
      status: 'COMPLETED',
      endDate: new Date(),
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { tokenization },
  });
};
