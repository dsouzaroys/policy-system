import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import fileUpload from 'express-fileupload';
import logger from 'morgan';
import bodyParser from 'body-parser';
import {connectDB} from './config/database.js';
import { startMonitoring, stopMonitoring } from './helpers/systemMonitor.js';
import errorHandler from './middleware/errorHandler.js';

import uploadRoutes from './routes/uploadRoutes.js';
import policyRoutes from './routes/policyRoutes.js';
import messageRoutes from './routes/messageRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(logger());

/** Logger: import and create instance */
import SimpleNodeLogger from 'simple-node-logger';

const opts = {
    logFilePath: 'logs.log',
    timestampFormat: 'YYYY-MM-DD HH:mm:ss.SSS'
};
const log = SimpleNodeLogger.createSimpleLogger(opts);


    
// Middleware
app.use(express.json());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.urlencoded({
	extended: true
}));
app.use(fileUpload({
  createParentPath: true,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  abortOnLimit: true,
  responseOnLimit: 'File size exceeds the limit of 50MB',
  useTempFiles: true,
  tempFileDir: '/tmp/',
}));

// Routes
app.use('/api/upload', uploadRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/messages', messageRoutes);

// Error Handler
app.use(errorHandler);

// Handle server restart on high CPU
const restartServer = () => {
  console.log('Restarting server due to high CPU usage...');
  stopMonitoring();
  process.exit(1);
};

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(
        `CPU threshold monitoring enabled at ${process.env.CPU_THRESHOLD}%`
      );
    });

    const cpuThreshold = parseInt(process.env.CPU_THRESHOLD) || 70;
    startMonitoring(cpuThreshold, restartServer);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful Shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  stopMonitoring();
  process.exit(0);
});