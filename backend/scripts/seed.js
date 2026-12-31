import mongoose from 'mongoose';
import { config } from '../src/config.js';
import { provision } from '../src/services/provisioning.js';

await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 6000 });
await provision();
await mongoose.disconnect();
