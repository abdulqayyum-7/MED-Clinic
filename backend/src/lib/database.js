import mongoose from 'mongoose';
import { config } from '../config.js';
import { logger } from './logger.js';
import { provision } from '../services/provisioning.js';

const PROVISION_INTERVAL_MS = 6 * 60 * 60 * 1000;

let connecting = null;
let lastProvisionedAt = 0;

/**
 * Connects once per process and reuses the connection, so a warm serverless
 * instance does not open a new pool for every request.
 */
export async function connectDatabase() {
  if (mongoose.connection.readyState !== 1) {
    connecting ??= mongoose
      .connect(config.mongoUri, { serverSelectionTimeoutMS: 6000, maxPoolSize: 10 })
      .finally(() => {
        connecting = null;
      });
    await connecting;
  }

  if (config.autoProvision && Date.now() - lastProvisionedAt > PROVISION_INTERVAL_MS) {
    lastProvisionedAt = Date.now();
    try {
      await provision();
    } catch (error) {
      lastProvisionedAt = 0;
      logger.error({ err: error }, 'provisioning failed');
    }
  }
}

export async function pingDatabase() {
  await connectDatabase();
  await mongoose.connection.db.admin().ping();
}
