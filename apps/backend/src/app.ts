import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { adminRouter } from './routes/admin.routes.js';
import { appointmentsRouter } from './routes/appointments.routes.js';
import { blogsRouter } from './routes/blogs.routes.js';
import { galleryRouter } from './routes/gallery.routes.js';
import { mediaRouter } from './routes/media.routes.js';
import { publicRouter } from './routes/public.routes.js';
import { reviewsRouter } from './routes/reviews.routes.js';
import { servicesRouter } from './routes/services.routes.js';
import { youtubeRouter } from './routes/youtube.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()),
      credentials: false,
    })
  );
  app.use(express.json({ limit: '200kb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit exceeded. Please try again shortly.' },
  });

  app.use('/api', apiLimiter);

  app.use('/api', publicRouter);
  app.use('/api/appointments', appointmentsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/blogs', blogsRouter);
  app.use('/api/gallery', galleryRouter);
  app.use('/api/media', mediaRouter);
  app.use('/api/services', servicesRouter);
  app.use('/api/youtube', youtubeRouter);
  app.use('/api/reviews', reviewsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
