import mongoose from 'mongoose';
import app from './app.js';
import { config } from './config.js';
import { logger } from './lib/logger.js';

const server = app.listen(config.port, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'could not start');
    process.exit(1);
  }
  logger.info({ url: `http://localhost:${config.port}/api/v1` }, 'api listening');
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}
