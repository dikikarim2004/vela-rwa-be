import { Router } from 'express';

// Import route modules
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import showroomRoutes from './showroom.routes';
import carRoutes from './car.routes';
import creditRoutes from './credit.routes';
import biCheckingRoutes from './biChecking.routes';
import tokenizationRoutes from './tokenization.routes';
import nftRoutes from './nft.routes';
import dividendRoutes from './dividend.routes';
import investorRoutes from './investor.routes';
import notificationRoutes from './notification.routes';
import adminRoutes from './admin.routes';

const router = Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/showrooms', showroomRoutes);
router.use('/cars', carRoutes);
router.use('/credits', creditRoutes);
router.use('/bi-checkings', biCheckingRoutes);
router.use('/tokenizations', tokenizationRoutes);
router.use('/nft', nftRoutes);
router.use('/dividends', dividendRoutes);
router.use('/investors', investorRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

export default router;
