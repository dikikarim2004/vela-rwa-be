import multer from 'multer';
import path from 'path';
import fs from 'fs';
import config from '../config';
import { AppError } from './error';

// Ensure upload directories exist
const ensureDirectoryExists = (dirPath: string) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Storage configuration for car images
const carImageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const uploadPath = path.join(config.upload.uploadDir, 'cars');
    ensureDirectoryExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (_req, file, cb) => {
    // Generate unique filename: car-{timestamp}-{random}.{ext}
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `car-${uniqueSuffix}${ext}`);
  },
});

// Storage configuration for documents (KTP, etc)
const documentStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const uploadPath = path.join(config.upload.uploadDir, 'documents');
    ensureDirectoryExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `doc-${uniqueSuffix}${ext}`);
  },
});

// Storage configuration for profile photos
const profileStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const uploadPath = path.join(config.upload.uploadDir, 'profiles');
    ensureDirectoryExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `profile-${uniqueSuffix}${ext}`);
  },
});

// File filter for images
const imageFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (config.upload.allowedImageTypes.includes(file.mimetype as any)) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files are allowed (JPEG, PNG, JPG, WEBP)', 400));
  }
};

// File filter for documents
const documentFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (config.upload.allowedDocTypes.includes(file.mimetype as any)) {
    cb(null, true);
  } else {
    cb(new AppError('Only PDF and image files are allowed', 400));
  }
};

// Upload middleware for car images (multiple files)
export const uploadCarImages = multer({
  storage: carImageStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: config.upload.maxFileSize, // 10MB
    files: 10, // Maximum 10 images per upload
  },
}).array('images', 10);

// Upload middleware for single car image
export const uploadCarImage = multer({
  storage: carImageStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
}).single('image');

// Upload middleware for documents (KTP, STNK, etc)
export const uploadDocument = multer({
  storage: documentStorage,
  fileFilter: documentFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
}).single('document');

// Upload middleware for profile photo
export const uploadProfilePhoto = multer({
  storage: profileStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
}).single('photo');

// Utility function to delete file
export const deleteFile = (filePath: string): void => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};

// Utility function to get public URL for uploaded file
export const getFileUrl = (filename: string, type: 'cars' | 'documents' | 'profiles'): string => {
  // Return relative URL that will be served by Express static middleware
  return `/uploads/${type}/${filename}`;
};

// Utility function to get full file path
export const getFilePath = (filename: string, type: 'cars' | 'documents' | 'profiles'): string => {
  return path.join(config.upload.uploadDir, type, filename);
};
