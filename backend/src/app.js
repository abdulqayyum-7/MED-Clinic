import express from 'express';
import helmet from 'helmet';
import { connectDatabase, pingDatabase } from './lib/database.js';
import { httpLogger } from './lib/logger.js';
import { errorHandler, routeNotFound } from './middleware/errors.js';
import { authRoutes } from './routes/auth.js';
import { bookingRoutes } from './routes/bookings.js';
import { resourceRoutes } from './routes/resources.js';

const app = express();

app.disable('x-powered-by');
app.use(httpLogger);
app.use(helmet());
app.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(express.json({ limit: '16kb' }));

app.get('/api/v1/health', async (req, res) => {
  let database = 'up';
  try {
    await pingDatabase();
  } catch (error) {
    req.log.error({ err: error }, 'database unreachable');
    database = 'down';
  }
  res.status(database === 'up' ? 200 : 503).json({
    status: database === 'up' ? 'ok' : 'unavailable',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    dependencies: { database },
  });
});

const v1 = express.Router();
v1.use(async (_req, _res, next) => {
  await connectDatabase();
  next();
});
v1.use('/auth', authRoutes);
v1.use('/resources', resourceRoutes);
v1.use('/bookings', bookingRoutes);
app.use('/api/v1', v1);

app.use(routeNotFound);
app.use(errorHandler);

// Vercel serves this default export. Locally, src/dev.js starts a server around it.
export default app;
