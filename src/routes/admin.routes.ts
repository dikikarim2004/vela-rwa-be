import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as adminController from '../controllers/admin.controller';

const router = Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize('ADMIN'));

// @route   GET /api/v1/admin/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private (Admin only)
router.get('/dashboard/stats', asyncHandler(adminController.getDashboardStats));

// @route   GET /api/v1/admin/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', asyncHandler(adminController.getAllUsers));

// @route   GET /api/v1/admin/users/:id
// @desc    Get user detail
// @access  Private (Admin only)
router.get('/users/:id', asyncHandler(adminController.getUserById));

// @route   PUT /api/v1/admin/users/:id/activate
// @desc    Activate user
// @access  Private (Admin only)
router.put('/users/:id/activate', asyncHandler(adminController.activateUser));

// @route   PUT /api/v1/admin/users/:id/deactivate
// @desc    Deactivate user
// @access  Private (Admin only)
router.put('/users/:id/deactivate', asyncHandler(adminController.deactivateUser));

// @route   GET /api/v1/admin/analytics
// @desc    Get analytics data
// @access  Private (Admin only)
router.get('/analytics', asyncHandler(adminController.getAnalytics));

// @route   GET /api/v1/admin/logs
// @desc    Get system logs
// @access  Private (Admin only)
router.get('/logs', asyncHandler(adminController.getSystemLogs));

export default router;
