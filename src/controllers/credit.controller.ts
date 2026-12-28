import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Create credit application
 * @route   POST /api/v1/credits/applications
 * @access  Private (Buyer only)
 */
export const createApplication = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const {
    carId,
    downPayment,
    loanAmount,
    tenorMonths,
    monthlyInstallment,
    interestRate,
    employmentStatus,
    monthlyIncome,
    companyName,
  } = req.body;

  // Check if car exists
  const car = await prisma.car.findUnique({
    where: { id: carId },
  });

  if (!car) {
    throw new AppError('Car not found', 404);
  }

  if (car.status !== 'AVAILABLE') {
    throw new AppError('Car is not available', 400);
  }

  const application = await prisma.creditApplication.create({
    data: {
      userId,
      carId,
      downPayment: Number(downPayment),
      loanAmount: Number(loanAmount),
      tenorMonths: Number(tenorMonths),
      monthlyInstallment: Number(monthlyInstallment),
      interestRate: Number(interestRate),
      employmentStatus,
      monthlyIncome: Number(monthlyIncome),
      companyName: companyName || null,
      status: 'PENDING',
    },
  });

  res.status(201).json({
    success: true,
    data: { application },
  });
};

/**
 * @desc    Get credit applications (filtered by role)
 * @route   GET /api/v1/credits/applications
 * @access  Private
 */
export const getApplications = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const userRole = req.user?.role;
  const { status, page = 1, limit = 10 } = req.query;

  const where: any = {};

  // Filter based on role
  if (userRole === 'BUYER') {
    where.userId = userId;
  } else if (userRole === 'SHOWROOM') {
    // Get applications for showroom's cars
    const showroom = await prisma.showroom.findUnique({
      where: { userId },
    });
    
    if (showroom) {
      where.car = {
        showroomId: showroom.id,
      };
    }
  }
  // Admin sees all applications

  if (status) {
    where.status = status;
  }

  const [applications, total] = await Promise.all([
    prisma.creditApplication.findMany({
      where,
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
            phone: true,
          },
        },
        car: {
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
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.creditApplication.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      applications,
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
 * @desc    Get application by ID
 * @route   GET /api/v1/credits/applications/:id
 * @access  Private
 */
export const getApplicationById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const userRole = req.user?.role;

  const application = await prisma.creditApplication.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          fullName: true,
          email: true,
          phone: true,
          address: true,
          dateOfBirth: true,
        },
      },
      car: {
        include: {
          showroom: true,
        },
      },
    },
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  // Check authorization
  if (userRole === 'BUYER' && application.userId !== userId) {
    throw new AppError('Not authorized to view this application', 403);
  }

  if (userRole === 'SHOWROOM') {
    const showroom = await prisma.showroom.findUnique({
      where: { userId },
    });
    
    if (showroom && application.car.showroomId !== showroom.id) {
      throw new AppError('Not authorized to view this application', 403);
    }
  }

  res.status(200).json({
    success: true,
    data: { application },
  });
};

/**
 * @desc    Update application
 * @route   PUT /api/v1/credits/applications/:id
 * @access  Private (Buyer owner)
 */
export const updateApplication = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  const application = await prisma.creditApplication.findUnique({
    where: { id },
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  if (application.userId !== userId) {
    throw new AppError('Not authorized to update this application', 403);
  }

  if (application.status !== 'PENDING' && application.status !== 'DRAFT') {
    throw new AppError('Cannot update application in current status', 400);
  }

  const updatedApplication = await prisma.creditApplication.update({
    where: { id },
    data: {
      ...req.body,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { application: updatedApplication },
  });
};

/**
 * @desc    Update application status
 * @route   PUT /api/v1/credits/applications/:id/status
 * @access  Private (Showroom or Admin)
 */
export const updateApplicationStatus = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { status, note } = req.body;

  const application = await prisma.creditApplication.update({
    where: { id },
    data: {
      status,
      rejectionReason: note || undefined,
      approvedAt: status === 'APPROVED' ? new Date() : undefined,
      updatedAt: new Date(),
    },
  });

  // TODO: Send notification to buyer

  res.status(200).json({
    success: true,
    data: { application },
  });
};

/**
 * @desc    Cancel application
 * @route   DELETE /api/v1/credits/applications/:id
 * @access  Private (Buyer owner)
 */
export const cancelApplication = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  const application = await prisma.creditApplication.findUnique({
    where: { id },
  });

  if (!application) {
    throw new AppError('Application not found', 404);
  }

  if (application.userId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  await prisma.creditApplication.update({
    where: { id },
    data: {
      status: 'CANCELLED',
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: 'Application cancelled successfully',
  });
};
