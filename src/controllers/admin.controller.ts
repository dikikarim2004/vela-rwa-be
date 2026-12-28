import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/v1/admin/dashboard/stats
 * @access  Private (Admin only)
 */
export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  const [
    totalUsers,
    totalShowrooms,
    totalCars,
    totalTokenizations,
    totalNFTs,
    totalTransactions,
    pendingApplications,
    pendingKYCs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.showroom.count(),
    prisma.car.count(),
    prisma.tokenization.count(),
    prisma.nFTToken.count(),
    prisma.tokenTransaction.count(),
    prisma.creditApplication.count({ where: { status: 'PENDING' } }),
    prisma.investorKYC.count({ where: { status: 'PENDING' } }),
  ]);

  // Get recent activities
  const recentUsers = await prisma.user.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  const recentTransactions = await prisma.tokenTransaction.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: {
      token: {
        include: {
          tokenization: {
            select: {
              assetName: true,
            },
          },
        },
      },
      toUser: {
        select: {
          fullName: true,
        },
      },
    },
  });

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalShowrooms,
        totalCars,
        totalTokenizations,
        totalNFTs,
        totalTransactions,
        pendingApplications,
        pendingKYCs,
      },
      recentUsers,
      recentTransactions,
    },
  });
};

/**
 * @desc    Get all users
 * @route   GET /api/v1/admin/users
 * @access  Private (Admin only)
 */
export const getAllUsers = async (req: AuthRequest, res: Response) => {
  const { role, kycStatus, search, page = 1, limit = 20 } = req.query;

  const where: any = {};

  if (role) {
    where.role = role;
  }

  if (kycStatus) {
    where.kycStatus = kycStatus;
  }

  if (search) {
    where.OR = [
      { fullName: { contains: search as string, mode: 'insensitive' } },
      { email: { contains: search as string, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        kycStatus: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            creditApplications: true,
            nftTokens: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.user.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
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
 * @desc    Get user by ID
 * @route   GET /api/v1/admin/users/:id
 * @access  Private (Admin only)
 */
export const getUserById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      showroom: true,
      investorKYC: true,
      wallet: true,
      creditApplications: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      nftTokens: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { user },
  });
};

/**
 * @desc    Activate user
 * @route   PUT /api/v1/admin/users/:id/activate
 * @access  Private (Admin only)
 */
export const activateUser = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const user = await prisma.user.update({
    where: { id },
    data: {
      isActive: true,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { user },
  });
};

/**
 * @desc    Deactivate user
 * @route   PUT /api/v1/admin/users/:id/deactivate
 * @access  Private (Admin only)
 */
export const deactivateUser = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const user = await prisma.user.update({
    where: { id },
    data: {
      isActive: false,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { user },
  });
};

/**
 * @desc    Get analytics data
 * @route   GET /api/v1/admin/analytics
 * @access  Private (Admin only)
 */
export const getAnalytics = async (req: AuthRequest, res: Response) => {
  const { startDate, endDate } = req.query;

  const dateFilter: any = {};
  if (startDate) {
    dateFilter.gte = new Date(startDate as string);
  }
  if (endDate) {
    dateFilter.lte = new Date(endDate as string);
  }

  // User registrations
  const userStats = await prisma.user.groupBy({
    by: ['role'],
    _count: true,
  });

  // Transaction volume
  const transactionStats = await prisma.tokenTransaction.aggregate({
    _sum: {
      amount: true,
    },
    _count: true,
    where: dateFilter.gte || dateFilter.lte ? { createdAt: dateFilter } : undefined,
  });

  // Tokenization stats
  const tokenizationStats = await prisma.tokenization.groupBy({
    by: ['status'],
    _count: true,
    _sum: {
      totalValue: true,
      tokensSold: true,
    },
  });

  // Credit application stats
  const creditStats = await prisma.creditApplication.groupBy({
    by: ['status'],
    _count: true,
  });

  res.status(200).json({
    success: true,
    data: {
      userStats,
      transactionStats: {
        totalVolume: transactionStats._sum.amount || 0,
        totalCount: transactionStats._count,
      },
      tokenizationStats,
      creditStats,
    },
  });
};

/**
 * @desc    Get system logs
 * @route   GET /api/v1/admin/logs
 * @access  Private (Admin only)
 */
export const getSystemLogs = async (req: AuthRequest, res: Response) => {
  const { entityType, action, page = 1, limit = 50 } = req.query;

  const where: any = {};

  if (entityType) {
    where.entityType = entityType;
  }

  if (action) {
    where.action = action;
  }

  const [logs, total] = await Promise.all([
    prisma.systemLog.findMany({
      where,
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.systemLog.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      logs,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    },
  });
};
