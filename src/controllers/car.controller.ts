import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';

/**
 * @desc    Get all cars with filters
 * @route   GET /api/v1/cars
 * @access  Public
 */
export const getCars = async (req: AuthRequest, res: Response) => {
  const {
    category,
    minPrice,
    maxPrice,
    minYear,
    maxYear,
    transmission,
    condition,
    showroomId,
    search,
    page = 1,
    limit = 12,
  } = req.query;

  const where: any = {
    status: 'AVAILABLE',
  };

  if (category) {
    where.category = category;
  }

  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = Number(minPrice);
    if (maxPrice) where.price.lte = Number(maxPrice);
  }

  if (minYear || maxYear) {
    where.year = {};
    if (minYear) where.year.gte = Number(minYear);
    if (maxYear) where.year.lte = Number(maxYear);
  }

  if (transmission) {
    where.transmission = transmission;
  }

  if (condition) {
    where.condition = condition;
  }

  if (showroomId) {
    where.showroomId = showroomId;
  }

  if (search) {
    where.OR = [
      { brand: { contains: search as string, mode: 'insensitive' } },
      { model: { contains: search as string, mode: 'insensitive' } },
    ];
  }

  const [cars, total] = await Promise.all([
    prisma.car.findMany({
      where,
      include: {
        showroom: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.car.count({ where }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      cars,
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
 * @desc    Get car by ID
 * @route   GET /api/v1/cars/:id
 * @access  Public
 */
export const getCarById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const car = await prisma.car.findUnique({
    where: { id },
    include: {
      showroom: {
        include: {
          user: {
            select: {
              fullName: true,
              email: true,
              phone: true,
            },
          },
        },
      },
    },
  });

  if (!car) {
    throw new AppError('Car not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { car },
  });
};

/**
 * @desc    Create new car
 * @route   POST /api/v1/cars
 * @access  Private (Showroom only)
 */
export const createCar = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const {
    brand,
    model,
    year,
    price,
    mileage,
    transmission,
    fuelType,
    category,
    condition,
    description,
    images,
    specifications,
  } = req.body;

  // Get showroom
  const showroom = await prisma.showroom.findUnique({
    where: { userId },
  });

  if (!showroom) {
    throw new AppError('Showroom not found. Please register your showroom first', 404);
  }

  if (showroom.status !== 'APPROVED') {
    throw new AppError('Showroom must be approved before adding cars', 403);
  }

  const car = await prisma.car.create({
    data: {
      showroomId: showroom.id,
      brand,
      model,
      year: Number(year),
      price: Number(price),
      mileage: mileage ? Number(mileage) : null,
      transmission,
      fuelType,
      category,
      condition,
      description: description || null,
      images: images || [],
      specifications: specifications || null,
      status: 'AVAILABLE',
    },
  });

  res.status(201).json({
    success: true,
    data: { car },
  });
};

/**
 * @desc    Update car
 * @route   PUT /api/v1/cars/:id
 * @access  Private (Showroom owner)
 */
export const updateCar = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  const car = await prisma.car.findUnique({
    where: { id },
    include: { showroom: true },
  });

  if (!car) {
    throw new AppError('Car not found', 404);
  }

  if (car.showroom.userId !== userId) {
    throw new AppError('Not authorized to update this car', 403);
  }

  const updatedCar = await prisma.car.update({
    where: { id },
    data: {
      ...req.body,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { car: updatedCar },
  });
};

/**
 * @desc    Delete car
 * @route   DELETE /api/v1/cars/:id
 * @access  Private (Showroom owner)
 */
export const deleteCar = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  const car = await prisma.car.findUnique({
    where: { id },
    include: { showroom: true },
  });

  if (!car) {
    throw new AppError('Car not found', 404);
  }

  if (car.showroom.userId !== userId) {
    throw new AppError('Not authorized to delete this car', 403);
  }

  await prisma.car.delete({
    where: { id },
  });

  res.status(200).json({
    success: true,
    message: 'Car deleted successfully',
  });
};

/**
 * @desc    Upload car images
 * @route   POST /api/v1/cars/:id/images
 * @access  Private (Showroom owner)
 */
export const uploadCarImages = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    throw new AppError('No images uploaded', 400);
  }

  const car = await prisma.car.findUnique({
    where: { id },
    include: { showroom: true },
  });

  if (!car) {
    throw new AppError('Car not found', 404);
  }

  if (car.showroom.userId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  // Generate URLs for uploaded images
  const imageUrls = files.map(file => `/uploads/cars/${file.filename}`);

  // Append new images to existing ones
  const allImages = [...car.images, ...imageUrls];

  const updatedCar = await prisma.car.update({
    where: { id },
    data: {
      images: allImages,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: `${files.length} image(s) uploaded successfully`,
    data: { car: updatedCar },
  });
};

/**
 * @desc    Update car status
 * @route   PUT /api/v1/cars/:id/status
 * @access  Private (Showroom owner)
 */
export const updateCarStatus = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;
  const { status } = req.body;

  const car = await prisma.car.findUnique({
    where: { id },
    include: { showroom: true },
  });

  if (!car) {
    throw new AppError('Car not found', 404);
  }

  if (car.showroom.userId !== userId) {
    throw new AppError('Not authorized', 403);
  }

  const updatedCar = await prisma.car.update({
    where: { id },
    data: {
      status,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { car: updatedCar },
  });
};
