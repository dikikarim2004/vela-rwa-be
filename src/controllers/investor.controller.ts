import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Submit KYC verification
 * @route   POST /api/v1/investors/kyc
 * @access  Private (Investor only)
 */
export const submitKYC = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const {
    fullName,
    idCardNumber,
    dateOfBirth,
    address,
    occupation,
    annualIncome,
    investmentExperience,
    idCardImageUrl,
    selfieImageUrl,
    documents,
  } = req.body;

  // Check if KYC already exists
  const existingKYC = await prisma.investorKYC.findUnique({
    where: { userId },
  });

  if (existingKYC && existingKYC.status === 'APPROVED') {
    throw new AppError('KYC already approved', 400);
  }

  const kyc = await prisma.investorKYC.upsert({
    where: { userId },
    update: {
      fullName,
      idCardNumber,
      dateOfBirth: new Date(dateOfBirth),
      address,
      occupation: occupation || undefined,
      annualIncome: annualIncome ? Number(annualIncome) : undefined,
      investmentExperience: investmentExperience || undefined,
      idCardImageUrl: idCardImageUrl || undefined,
      selfieImageUrl: selfieImageUrl || undefined,
      documents: documents || undefined,
      status: 'PENDING',
      submittedAt: new Date(),
      updatedAt: new Date(),
    },
    create: {
      userId,
      fullName,
      idCardNumber,
      dateOfBirth: new Date(dateOfBirth),
      address,
      occupation: occupation || null,
      annualIncome: annualIncome ? Number(annualIncome) : null,
      investmentExperience: investmentExperience || null,
      idCardImageUrl: idCardImageUrl || null,
      selfieImageUrl: selfieImageUrl || null,
      documents: documents || null,
      status: 'PENDING',
      submittedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { kyc },
  });
};

/**
 * @desc    Get KYC status
 * @route   GET /api/v1/investors/kyc
 * @access  Private (Investor only)
 */
export const getKYCStatus = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  const kyc = await prisma.investorKYC.findUnique({
    where: { userId },
  });

  if (!kyc) {
    return res.status(200).json({
      success: true,
      data: { kyc: null },
    });
  }

  res.status(200).json({
    success: true,
    data: { kyc },
  });
};

/**
 * @desc    Get investor portfolio
 * @route   GET /api/v1/investors/portfolio
 * @access  Private (Investor only)
 */
export const getPortfolio = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  // Get user's NFTs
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
  });

  // Calculate portfolio value
  const totalInvestment = nftTokens.reduce((sum, nft) => {
    return sum + nft.tokenization.tokenPrice;
  }, 0);

  // Get dividends
  const dividendPayments = await prisma.dividendPayment.findMany({
    where: { investorId: userId },
  });

  const totalDividends = dividendPayments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + p.amount, 0);

  res.status(200).json({
    success: true,
    data: {
      nftTokens,
      summary: {
        totalNFTs: nftTokens.length,
        totalInvestment,
        totalDividends,
        totalValue: totalInvestment + totalDividends,
      },
    },
  });
};

/**
 * @desc    Get investor transactions
 * @route   GET /api/v1/investors/transactions
 * @access  Private (Investor only)
 */
export const getTransactions = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { page = 1, limit = 20 } = req.query;

  const [transactions, total] = await Promise.all([
    prisma.tokenTransaction.findMany({
      where: {
        OR: [{ fromUserId: userId }, { toUserId: userId }],
      },
      include: {
        token: {
          include: {
            tokenization: {
              select: {
                assetName: true,
                imageUrl: true,
              },
            },
          },
        },
        fromUser: {
          select: {
            fullName: true,
          },
        },
        toUser: {
          select: {
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.tokenTransaction.count({
      where: {
        OR: [{ fromUserId: userId }, { toUserId: userId }],
      },
    }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      transactions,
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
 * @desc    Connect wallet
 * @route   POST /api/v1/investors/wallet
 * @access  Private (Investor only)
 */
export const connectWallet = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { walletAddress, walletType, network } = req.body;

  if (!walletAddress) {
    throw new AppError('Wallet address is required', 400);
  }

  // Check if wallet already connected
  const existingWallet = await prisma.wallet.findFirst({
    where: {
      walletAddress: walletAddress.toLowerCase(),
    },
  });

  if (existingWallet && existingWallet.userId !== userId) {
    throw new AppError('Wallet already connected to another account', 400);
  }

  const wallet = await prisma.wallet.upsert({
    where: { userId },
    update: {
      walletAddress: walletAddress.toLowerCase(),
      walletType: walletType || undefined,
      network: network || undefined,
      isActive: true,
      updatedAt: new Date(),
    },
    create: {
      userId,
      walletAddress: walletAddress.toLowerCase(),
      walletType: walletType || 'METAMASK',
      network: network || 'POLYGON',
      isActive: true,
    },
  });

  res.status(200).json({
    success: true,
    data: { wallet },
  });
};

/**
 * @desc    Get wallet info
 * @route   GET /api/v1/investors/wallet
 * @access  Private (Investor only)
 */
export const getWallet = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  const wallet = await prisma.wallet.findUnique({
    where: { userId },
  });

  if (!wallet) {
    return res.status(200).json({
      success: true,
      data: { wallet: null },
    });
  }

  res.status(200).json({
    success: true,
    data: { wallet },
  });
};

/**
 * @desc    Disconnect wallet
 * @route   DELETE /api/v1/investors/wallet
 * @access  Private (Investor only)
 */
export const disconnectWallet = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  await prisma.wallet.updateMany({
    where: { userId },
    data: {
      isActive: false,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: 'Wallet disconnected successfully',
  });
};

/**
 * @desc    Get pending KYC verifications
 * @route   GET /api/v1/investors/kyc/pending
 * @access  Private (Admin only)
 */
export const getPendingKYCs = async (req: AuthRequest, res: Response) => {
  const { page = 1, limit = 10 } = req.query;

  const [kycs, total] = await Promise.all([
    prisma.investorKYC.findMany({
      where: { status: 'PENDING' },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { submittedAt: 'asc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.investorKYC.count({ where: { status: 'PENDING' } }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      kycs,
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
 * @desc    Review KYC
 * @route   PUT /api/v1/investors/kyc/:id
 * @access  Private (Admin only)
 */
export const reviewKYC = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status, rejectionReason } = req.body;

  if (!['APPROVED', 'REJECTED'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const kyc = await prisma.investorKYC.update({
    where: { id },
    data: {
      status,
      rejectionReason: rejectionReason || undefined,
      verifiedAt: status === 'APPROVED' ? new Date() : undefined,
      updatedAt: new Date(),
    },
  });

  // Update user KYC status
  await prisma.user.update({
    where: { id: kyc.userId },
    data: {
      kycStatus: status,
    },
  });

  // TODO: Send notification to investor

  res.status(200).json({
    success: true,
    data: { kyc },
  });
};
