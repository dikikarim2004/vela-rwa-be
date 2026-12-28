import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as notificationController from '../controllers/notification.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// @route   GET /api/v1/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', asyncHandler(notificationController.getNotifications));

// @route   GET /api/v1/notifications/:id
// @desc    Get notification detail
// @access  Private
router.get('/:id', asyncHandler(notificationController.getNotificationById));

// @route   PUT /api/v1/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', asyncHandler(notificationController.markAsRead));

// @route   PUT /api/v1/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', asyncHandler(notificationController.markAllAsRead));

// @route   DELETE /api/v1/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', asyncHandler(notificationController.deleteNotification));

export default router;
