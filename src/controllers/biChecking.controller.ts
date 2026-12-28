import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Create BI checking
 * @route   POST /api/v1/bi-checkings
 * @access  Private (Buyer only)
 */
export const createBIChecking = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { fullName, idCardNumber, dateOfBirth, address } = req.body;

  // Check if user already has pending BI check
  const existingCheck = await prisma.bIChecking.findFirst({
    where: {
      userId,
      status: {
        in: ['PENDING', 'PROCESSING'],
      },
    },
  });

  if (existingCheck) {
    throw new AppError('You already have a pending BI check', 400);
  }

  const biChecking = await prisma.bIChecking.create({
    data: {
      userId,
      fullName,
      idCardNumber,
      dateOfBirth: new Date(dateOfBirth),
      address,
      status: 'PENDING',
    },
  });

  res.status(201).json({
    success: true,
    data: { biChecking },
  });
};

/**
 * @desc    Get BI checkings
 * @route   GET /api/v1/bi-checkings
 * @access  Private
 */
export const getBICheckings = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const userRole = req.user?.role;
  const { status, page = 1, limit = 10 } = req.query;

  const where: any = {};

  // Filter based on role
  if (userRole === 'BUYER') {
    where.userId = userId;
  }
  // Admin sees all

  if (status) {
    where.status = status;
  }

  const [biCheckings, total] = await Promise.all([
    prisma.bIChecking.findMany({
      where,
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.bIChecking.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      biCheckings,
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
 * @desc    Get BI checking by ID
 * @route   GET /api/v1/bi-checkings/:id
 * @access  Private
 */
export const getBICheckingById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const userRole = req.user?.role;

  const biChecking = await prisma.bIChecking.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          fullName: true,
          email: true,
          phone: true,
        },
      },
    },
  });

  if (!biChecking) {
    throw new AppError('BI checking not found', 404);
  }

  // Check authorization
  if (userRole === 'BUYER' && biChecking.userId !== userId) {
    throw new AppError('Not authorized to view this BI check', 403);
  }

  res.status(200).json({
    success: true,
    data: { biChecking },
  });
};

/**
/**
 * @desc    Upload KTP document
 * @route   POST /api/v1/bi-checkings/:id/upload-ktp
 * @access  Private (Buyer owner)
 */
export const uploadKTP = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const file = req.file;

  if (!file) {
    throw new AppError('No document uploaded', 400);
  }

  const biChecking = await prisma.bIChecking.findUnique({
    where: { id },
  });

  if (!biChecking) {
    throw new AppError('BI checking not found', 404);
  }

  if (biChecking.userId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  // Generate URL for uploaded document
  const ktpImageUrl = `/uploads/documents/${file.filename}`;

  const updatedBIChecking = await prisma.bIChecking.update({
    where: { id },
    data: {
      ktpImageUrl,
      status: 'PROCESSING',
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: 'KTP document uploaded successfully',
    data: { biChecking: updatedBIChecking },
  });
};

/**
 * @desc    Review BI checking (approve/block)
 * @route   PUT /api/v1/bi-checkings/:id/review
 * @access  Private (Admin only)
 */
export const reviewBIChecking = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status, biScore, biStatus, adminNote } = req.body;

  if (!['CLEAN', 'BLOCKED'].includes(status)) {
    throw new AppError('Invalid status. Must be CLEAN or BLOCKED', 400);
  }

  const biChecking = await prisma.bIChecking.update({
    where: { id },
    data: {
      status,
      biScore: biScore || undefined,
      biStatus: biStatus || undefined,
      adminNote: adminNote || undefined,
      verifiedAt: new Date(),
      updatedAt: new Date(),
    },
  });

  // Update user KYC status
  await prisma.user.update({
    where: { id: biChecking.userId },
    data: {
      kycStatus: status === 'CLEAN' ? 'APPROVED' : 'REJECTED',
    },
  });

  // TODO: Send notification to user

  res.status(200).json({
    success: true,
    data: { biChecking },
  });
};
