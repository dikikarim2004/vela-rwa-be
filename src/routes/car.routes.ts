import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import { uploadCarImages as uploadCarImagesMiddleware } from '../middleware/upload';
import * as carController from '../controllers/car.controller';

const router = Router();

// Public routes
// @route   GET /api/v1/cars
// @desc    Get all cars (with filters)
// @access  Public
router.get('/', asyncHandler(carController.getCars));

// @route   GET /api/v1/cars/:id
// @desc    Get car detail
// @access  Public
router.get('/:id', asyncHandler(carController.getCarById));

// Protected routes (Showroom)
router.use(authenticate);

// @route   POST /api/v1/cars
// @desc    Add new car
// @access  Private (Showroom only)
router.post('/', authorize('SHOWROOM'), asyncHandler(carController.createCar));

// @route   PUT /api/v1/cars/:id
// @desc    Update car
// @access  Private (Showroom owner)
router.put('/:id', authorize('SHOWROOM'), asyncHandler(carController.updateCar));

// @route   DELETE /api/v1/cars/:id
// @desc    Delete car
// @access  Private (Showroom owner)
router.delete('/:id', authorize('SHOWROOM'), asyncHandler(carController.deleteCar));

// @route   POST /api/v1/cars/:id/images
// @desc    Upload car images (multiple files)
// @access  Private (Showroom owner)
router.post(
  '/:id/images',
  authorize('SHOWROOM'),
  uploadCarImagesMiddleware,
  asyncHandler(carController.uploadCarImages)
);

// @route   PUT /api/v1/cars/:id/status
// @desc    Update car status
// @access  Private (Showroom owner)
router.put('/:id/status', authorize('SHOWROOM'), asyncHandler(carController.updateCarStatus));

export default router;
