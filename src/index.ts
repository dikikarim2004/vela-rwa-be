import app from './app';
import config from './config';
import prisma from './config/database';
import fs from 'fs';
import path from 'path';

const PORT = config.port;

// Create uploads directory if it doesn't exist
const uploadsDir = path.resolve(config.upload.uploadDir);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log(`✓ Created uploads directory: ${uploadsDir}`);
}

// Create subdirectories for different types of uploads
const uploadSubdirs = ['cars', 'documents', 'profiles', 'temp'];
uploadSubdirs.forEach(subdir => {
  const subdirPath = path.join(uploadsDir, subdir);
  if (!fs.existsSync(subdirPath)) {
    fs.mkdirSync(subdirPath, { recursive: true });
    console.log(`✓ Created subdirectory: ${subdir}/`);
  }
});

const server = app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   🚗 KreditMobil.online Backend API                  ║
  ║                                                       ║
  ║   Environment: ${config.env.padEnd(38)} ║
  ║   Port: ${PORT.toString().padEnd(44)} ║
  ║   API Version: ${config.apiVersion.padEnd(38)} ║
  ║   Upload Dir: ${config.upload.uploadDir.padEnd(37)} ║
  ║                                                       ║
  ║   Server: http://localhost:${PORT}                      ║
  ║   API: http://localhost:${PORT}/api/${config.apiVersion}         ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  
  server.close(async () => {
    console.log('HTTP server closed.');
    
    // Close database connection
    await prisma.$disconnect();
    console.log('Database connection closed.');
    
    process.exit(0);
  });
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error) => {
  console.error('Unhandled Rejection:', reason);
  gracefulShutdown('unhandledRejection');
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

export default server;
