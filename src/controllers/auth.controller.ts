import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/database';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import config from '../config';
import { AppError } from '../middleware/error';

const googleClient = new OAuth2Client(config.google.clientId);

/**
 * Generate JWT token
 */
const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

/**
 * Generate refresh token
 */
const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
};

/**
 * @desc    Google OAuth login
 * @route   POST /api/v1/auth/google
 * @access  Public
 */
export const googleAuth = async (req: AuthRequest, res: Response) => {
  const { credential } = req.body;

  if (!credential) {
    throw new AppError('Google credential is required', 400);
  }

  // Verify Google token
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: config.google.clientId,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    throw new AppError('Invalid Google token', 401);
  }

  // Find or create user
  let user = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (!user) {
    // Create new user
    user = await prisma.user.create({
      data: {
        fullName: payload.name || '',
        email: payload.email,
        photoUrl: payload.picture || null,
        isActive: true,
        role: 'BUYER', // Default role
      },
    });
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403);
  }

  // Generate tokens
  const token = generateToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        photoUrl: user.photoUrl,
        role: user.role,
        kycStatus: user.kycStatus,
      },
      token,
      refreshToken,
    },
  });
};

/**
 * @desc    Register user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
export const register = async (req: AuthRequest, res: Response) => {
  const { fullName, email, password, phone, role } = req.body;

  // Validation
  if (!fullName || !email || !password) {
    throw new AppError('Please provide all required fields', 400);
  }

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError('Email already registered', 400);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      password: hashedPassword,
      phone: phone || null,
      role: role || 'BUYER',
      isActive: true,
    },
  });

  // Generate tokens
  const token = generateToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  res.status(201).json({
    success: true,
    data: {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token,
      refreshToken,
    },
  });
};

/**
 * @desc    Login with email/password
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
export const login = async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Please provide email and password', 400);
  }

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.password) {
    throw new AppError('Invalid credentials', 401);
  }

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403);
  }

  // Generate tokens
  const token = generateToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        kycStatus: user.kycStatus,
      },
      token,
      refreshToken,
    },
  });
};

/**
 * @desc    Logout user
 * @route   POST /api/v1/auth/logout
 * @access  Private
 */
export const logout = async (req: AuthRequest, res: Response) => {
  // JWT is stateless, so just return success
  // In production, you might want to blacklist the token
  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
};

/**
 * @desc    Get current user
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user?.userId },
    include: {
      showroom: true,
      investorKYC: true,
      wallet: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        address: user.address,
        photoUrl: user.photoUrl,
        role: user.role,
        kycStatus: user.kycStatus,
        isActive: user.isActive,
        showroom: user.showroom,
        investorKYC: user.investorKYC,
        wallet: user.wallet,
      },
    },
  });
};

/**
 * @desc    Refresh access token
 * @route   POST /api/v1/auth/refresh
 * @access  Public
 */
export const refreshToken = async (req: AuthRequest, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('Refresh token is required', 400);
  }

  try {
    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as { userId: string };

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || !user.isActive) {
      throw new AppError('Invalid refresh token', 401);
    }

    // Generate new tokens
    const newToken = generateToken(user.id);
    const newRefreshToken = generateRefreshToken(user.id);

    res.status(200).json({
      success: true,
      data: {
        token: newToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    throw new AppError('Invalid refresh token', 401);
  }
};
