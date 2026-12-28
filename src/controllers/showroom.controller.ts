import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Get all showrooms
 * @route   GET /api/v1/showrooms
 * @access  Public
 */
export const getShowrooms = async (req: AuthRequest, res: Response) => {
  const { status, search, page = 1, limit = 10 } = req.query;

  const where: any = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: 'insensitive' } },
      { description: { contains: search as string, mode: 'insensitive' } },
    ];
  }

  const [showrooms, total] = await Promise.all([
    prisma.showroom.findMany({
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
    prisma.showroom.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      showrooms,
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
 * @desc    Get showroom by ID
 * @route   GET /api/v1/showrooms/:id
 * @access  Public
 */
export const getShowroomById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const showroom = await prisma.showroom.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          fullName: true,
          email: true,
          phone: true,
        },
      },
      cars: {
        where: { status: 'AVAILABLE' },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!showroom) {
    throw new AppError('Showroom not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { showroom },
  });
};

/**
 * @desc    Register new showroom
 * @route   POST /api/v1/showrooms/register
 * @access  Private (Showroom role)
 */
export const registerShowroom = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { name, description, address, documents } = req.body;

  if (!name || !address) {
    throw new AppError('Please provide name and address', 400);
  }

  // Check if user already has a showroom
  const existingShowroom = await prisma.showroom.findUnique({
    where: { userId },
  });

  if (existingShowroom) {
    throw new AppError('User already has a showroom', 400);
  }

  const showroom = await prisma.showroom.create({
    data: {
      userId,
      name,
      description: description || null,
      address,
      documents: documents || null,
      status: 'PENDING',
    },
  });

  res.status(201).json({
    success: true,
    data: { showroom },
  });
};

/**
 * @desc    Update showroom
 * @route   PUT /api/v1/showrooms/:id
 * @access  Private (Showroom owner or Admin)
 */
export const updateShowroom = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const { name, description, address } = req.body;

  const showroom = await prisma.showroom.findUnique({
    where: { id },
  });

  if (!showroom) {
    throw new AppError('Showroom not found', 404);
  }

  // Check ownership
  if (showroom.userId !== userId && req.user?.role !== 'ADMIN') {
    throw new AppError('Not authorized to update this showroom', 403);
  }

  const updatedShowroom = await prisma.showroom.update({
    where: { id },
    data: {
      name: name || undefined,
      description: description || undefined,
      address: address || undefined,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { showroom: updatedShowroom },
  });
};

/**
 * @desc    Upload showroom documents
 * @route   POST /api/v1/showrooms/:id/documents
 * @access  Private (Showroom owner)
 */
export const uploadDocuments = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const { documents } = req.body;

  const showroom = await prisma.showroom.findUnique({
    where: { id },
  });

  if (!showroom) {
    throw new AppError('Showroom not found', 404);
  }

  if (showroom.userId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  const updatedShowroom = await prisma.showroom.update({
    where: { id },
    data: {
      documents,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { showroom: updatedShowroom },
  });
};

/**
 * @desc    Approve showroom
 * @route   POST /api/v1/showrooms/:id/approve
 * @access  Private (Admin only)
 */
export const approveShowroom = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const showroom = await prisma.showroom.update({
    where: { id },
    data: {
      status: 'APPROVED',
      approvedAt: new Date(),
      updatedAt: new Date(),
    },
  });

  // TODO: Send notification to showroom owner

  res.status(200).json({
    success: true,
    data: { showroom },
  });
};

/**
 * @desc    Reject showroom
 * @route   POST /api/v1/showrooms/:id/reject
 * @access  Private (Admin only)
 */
export const rejectShowroom = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;

  const showroom = await prisma.showroom.update({
    where: { id },
    data: {
      status: 'REJECTED',
      rejectionReason: reason || null,
      updatedAt: new Date(),
    },
  });

  // TODO: Send notification to showroom owner

  res.status(200).json({
    success: true,
    data: { showroom },
  });
};

/**
 * @desc    Suspend showroom
 * @route   POST /api/v1/showrooms/:id/suspend
 * @access  Private (Admin only)
 */
export const suspendShowroom = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const showroom = await prisma.showroom.update({
    where: { id },
    data: {
      status: 'SUSPENDED',
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { showroom },
  });
};
