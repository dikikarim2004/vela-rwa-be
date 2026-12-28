import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import { uploadProfilePhoto } from '../middleware/upload';
import * as userController from '../controllers/user.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// @route   GET /api/v1/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', asyncHandler(userController.getProfile));

// @route   PUT /api/v1/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', asyncHandler(userController.updateProfile));

// @route   POST /api/v1/users/upload-photo
// @desc    Upload profile photo
// @access  Private
router.post('/upload-photo', uploadProfilePhoto, asyncHandler(userController.uploadPhoto));

// @route   PUT /api/v1/users/password
// @desc    Change password
// @access  Private
router.put('/password', asyncHandler(userController.changePassword));

export default router;
