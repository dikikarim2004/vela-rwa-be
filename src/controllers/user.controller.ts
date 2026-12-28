import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import { AppError } from '../middleware/error';
import bcrypt from 'bcryptjs';

/**
 * @desc    Get user profile
 * @route   GET /api/v1/users/profile
 * @access  Private
 */
export const getProfile = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      showroom: true,
      investorKYC: true,
      wallet: true,
      creditApplications: {
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
      nftTokens: {
        where: { isActive: true },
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
 * @desc    Update user profile
 * @route   PUT /api/v1/users/profile
 * @access  Private
 */
export const updateProfile = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { fullName, phone, address, dateOfBirth, idCardNumber } = req.body;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      fullName: fullName || undefined,
      phone: phone || undefined,
      address: address || undefined,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      idCardNumber: idCardNumber || undefined,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    data: { user },
  });
};

/**
 * @desc    Upload profile photo
 * @route   POST /api/v1/users/upload-photo
 * @access  Private
 */
export const uploadPhoto = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const file = req.file;

  if (!file) {
    throw new AppError('No photo uploaded', 400);
  }

  // Generate URL for uploaded photo
  const photoUrl = `/uploads/profiles/${file.filename}`;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      photoUrl,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: 'Profile photo uploaded successfully',
    data: { user },
  });
};

/**
 * @desc    Change password
 * @route   PUT /api/v1/users/password
 * @access  Private
 */
export const changePassword = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new AppError('Please provide current and new password', 400);
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || !user.password) {
    throw new AppError('User not found', 404);
  }

  // Verify current password
  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect', 401);
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword,
      updatedAt: new Date(),
    },
  });

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
};
