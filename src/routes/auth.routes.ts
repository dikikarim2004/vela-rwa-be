import { Router } from 'express';
import { asyncHandler } from '../middleware/error';
import * as authController from '../controllers/auth.controller';

const router = Router();

// @route   POST /api/v1/auth/google
// @desc    Google OAuth login
// @access  Public
router.post('/google', asyncHandler(authController.googleAuth));

// @route   POST /api/v1/auth/register
// @desc    Register user (buyer/showroom/investor)
// @access  Public
router.post('/register', asyncHandler(authController.register));

// @route   POST /api/v1/auth/login
// @desc    Login with email/password
// @access  Public
router.post('/login', asyncHandler(authController.login));

// @route   POST /api/v1/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', asyncHandler(authController.logout));

// @route   GET /api/v1/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', asyncHandler(authController.getCurrentUser));

// @route   POST /api/v1/auth/refresh
// @desc    Refresh access token
// @access  Public
router.post('/refresh', asyncHandler(authController.refreshToken));

export default router;
