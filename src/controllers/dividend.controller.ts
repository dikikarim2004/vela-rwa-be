import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Create dividend distribution
 * @route   POST /api/v1/dividends
 * @access  Private (Showroom only)
 */
export const createDividend = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { tokenizationId, periodStart, periodEnd, totalAmount, description } = req.body;

  // Get showroom
  const showroom = await prisma.showroom.findUnique({
    where: { userId },
  });

  if (!showroom) {
    throw new AppError('Showroom not found', 404);
  }

  // Verify tokenization ownership
  const tokenization = await prisma.tokenization.findUnique({
    where: { id: tokenizationId },
  });

  if (!tokenization || tokenization.showroomId !== showroom.id) {
    throw new AppError('Tokenization not found or not owned by showroom', 404);
  }

  const dividend = await prisma.dividend.create({
    data: {
      tokenizationId,
      periodStart: new Date(periodStart),
      periodEnd: new Date(periodEnd),
      totalAmount: Number(totalAmount),
      description: description || null,
      status: 'PENDING',
    },
  });

  res.status(201).json({
    success: true,
    data: { dividend },
  });
};

/**
 * @desc    Get dividends for tokenization
 * @route   GET /api/v1/dividends/tokenization/:tokenizationId
 * @access  Private
 */
export const getTokenizationDividends = async (req: AuthRequest, res: Response) => {
  const { tokenizationId } = req.params;

  const dividends = await prisma.dividend.findMany({
    where: { tokenizationId },
    include: {
      payments: {
        include: {
          investor: {
            select: {
              fullName: true,
            },
          },
        },
      },
    },
    orderBy: { periodStart: 'desc' },
  });

  res.status(200).json({
    success: true,
    data: { dividends },
  });
};

/**
 * @desc    Get dividend by ID
 * @route   GET /api/v1/dividends/:id
 * @access  Private
 */
export const getDividendById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const dividend = await prisma.dividend.findUnique({
    where: { id },
    include: {
      tokenization: {
        include: {
          showroom: true,
        },
      },
      payments: {
        include: {
          investor: {
            select: {
              fullName: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!dividend) {
    throw new AppError('Dividend not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { dividend },
  });
};

/**
 * @desc    Calculate dividend distribution
 * @route   POST /api/v1/dividends/:id/calculate
 * @access  Private (Showroom owner or Admin)
 */
export const calculateDividend = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const dividend = await prisma.dividend.findUnique({
    where: { id },
    include: {
      tokenization: true,
    },
  });

  if (!dividend) {
    throw new AppError('Dividend not found', 404);
  }

  // Get all NFT owners
  const nftTokens = await prisma.nFTToken.findMany({
    where: {
      tokenizationId: dividend.tokenizationId,
      currentOwnerId: { not: null },
    },
  });

  if (nftTokens.length === 0) {
    throw new AppError('No NFT holders found', 400);
  }

  // Calculate dividend per token
  const dividendPerToken = dividend.totalAmount / nftTokens.length;

  // Group by owner and count tokens
  const ownerTokensMap = new Map<string, number>();
  nftTokens.forEach((nft) => {
    const ownerId = nft.currentOwnerId!;
    ownerTokensMap.set(ownerId, (ownerTokensMap.get(ownerId) || 0) + 1);
  });

  // Create dividend payments
  const payments = [];
  for (const [ownerId, tokenCount] of ownerTokensMap) {
    const amount = dividendPerToken * tokenCount;
    
    const payment = await prisma.dividendPayment.create({
      data: {
        dividendId: id,
        investorId: ownerId,
        amount,
        tokenCount,
        status: 'PENDING',
      },
    });
    payments.push(payment);
  }

  // Update dividend
  await prisma.dividend.update({
    where: { id },
    data: {
      status: 'CALCULATED',
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: {
      dividend,
      payments: payments.length,
      totalAmount: dividend.totalAmount,
    },
  });
};

/**
 * @desc    Distribute dividends to investors
 * @route   POST /api/v1/dividends/:id/distribute
 * @access  Private (Showroom owner or Admin)
 */
export const distributeDividend = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const dividend = await prisma.dividend.findUnique({
    where: { id },
    include: {
      payments: true,
    },
  });

  if (!dividend) {
    throw new AppError('Dividend not found', 404);
  }

  if (dividend.status !== 'CALCULATED') {
    throw new AppError('Dividend must be calculated first', 400);
  }

  // TODO: Implement actual payment processing (Midtrans/Xendit)
  // For now, just mark as distributed

  // Update all payments to PAID
  await prisma.dividendPayment.updateMany({
    where: { dividendId: id },
    data: {
      status: 'PAID',
      paidAt: new Date(),
    },
  });

  // Update dividend status
  await prisma.dividend.update({
    where: { id },
    data: {
      status: 'DISTRIBUTED',
      distributedAt: new Date(),
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: 'Dividends distributed successfully',
  });
};

/**
 * @desc    Get dividend payments
 * @route   GET /api/v1/dividends/:id/payments
 * @access  Private
 */
export const getDividendPayments = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const payments = await prisma.dividendPayment.findMany({
    where: { dividendId: id },
    include: {
      investor: {
        select: {
          fullName: true,
          email: true,
        },
      },
      dividend: {
        select: {
          periodStart: true,
          periodEnd: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    data: { payments },
  });
};

/**
 * @desc    Get investor's dividends
 * @route   GET /api/v1/dividends/investor/:userId
 * @access  Private (Investor or Admin)
 */
export const getInvestorDividends = async (req: AuthRequest, res: Response) => {
  const { userId } = req.params;
  const currentUserId = req.user?.userId;

  // Check authorization
  if (userId !== currentUserId && req.user?.role !== 'ADMIN') {
    throw new AppError('Not authorized', 403);
  }

  const payments = await prisma.dividendPayment.findMany({
    where: { investorId: userId },
    include: {
      dividend: {
        include: {
          tokenization: {
            select: {
              assetName: true,
              imageUrl: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Calculate totals
  const totalEarned = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = payments
    .filter((p) => p.status === 'PENDING')
    .reduce((sum, p) => sum + p.amount, 0);

  res.status(200).json({
    success: true,
    data: {
      payments,
      summary: {
        totalEarned,
        totalPending,
        totalPayments: payments.length,
      },
    },
  });
};

/**
 * @desc    Update payment status
 * @route   PUT /api/v1/dividends/payments/:paymentId
 * @access  Private (Showroom or Admin)
 */
export const updatePaymentStatus = async (req: AuthRequest, res: Response) => {
  const { paymentId } = req.params;
  const { status, txHash } = req.body;

  const payment = await prisma.dividendPayment.update({
    where: { id: paymentId },
    data: {
      status,
      txHash: txHash || undefined,
      paidAt: status === 'PAID' ? new Date() : undefined,
    },
  });

  res.status(200).json({
    success: true,
    data: { payment },
  });
};
