import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config, httpLogStream } from './config/index.js';
import { errorHandler, notFoundHandler } from './presentation/middleware/index.js';
import {
  authRouter,
  playerRouter,
  trialRouter,
  mlRouter,
  classificationRouter,
  auctionRouter,
  healthRouter,
} from './presentation/routes/index.js';

export function createApp(): Application {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors({
    origin: config.nodeEnv === 'production' 
      ? process.env.ALLOWED_ORIGINS?.split(',') ?? []
      : '*',
    credentials: true,
  }));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMaxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests, please try again later',
      },
    },
  });
  app.use(limiter);

  // Request parsing
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // HTTP logging
  if (config.nodeEnv !== 'test') {
    app.use(morgan('combined', { stream: httpLogStream }));
  }

  // API routes
  const apiRouter = express.Router();
  
  apiRouter.use('/auth', authRouter);
  apiRouter.use('/players', playerRouter);
  apiRouter.use('/trials', trialRouter);
  apiRouter.use('/ml', mlRouter);
  apiRouter.use('/classifications', classificationRouter);
  apiRouter.use('/auctions', auctionRouter);
  apiRouter.use('/health', healthRouter);

  app.use('/api/v1', apiRouter);

  // Root health check
  app.get('/', (_req, res) => {
    res.json({
      name: 'Cricket Auction System API',
      version: '1.0.0',
      status: 'running',
    });
  });

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
