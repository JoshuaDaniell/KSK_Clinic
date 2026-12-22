import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { reviewsRouter } from './routes/reviews.routes.js';
import { publicAppointmentsRouter } from './routes/publicAppointments.routes.js';
import { appointmentsExportRouter } from './routes/appointmentsExport.routes.js';
import { blogsRouter } from './routes/blogs.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.TRUST_PROXY_HOPS);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()),
      credentials: false,
    })
  );
  app.use('/api/public/appointments', publicAppointmentsRouter);
  app.use(express.json({ limit: '200kb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit exceeded. Please try again shortly.' },
  });

  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ksk-orthocare-backend' });
  });
  app.use('/api/reviews', reviewsRouter);
  app.use('/api/appointments/export', appointmentsExportRouter);
  app.use('/api/blogs', blogsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
