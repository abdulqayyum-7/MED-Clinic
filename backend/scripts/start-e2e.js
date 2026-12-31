/** Starts the API on an empty database that is reserved for end-to-end tests. */
import mongoose from 'mongoose';

const server = process.env.TEST_MONGODB_SERVER ?? 'mongodb://127.0.0.1:27017';
process.env.MONGODB_URI = `${server}/med_clinic_e2e`;

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 6000 });
await mongoose.connection.dropDatabase();
await mongoose.disconnect();
await import('../src/dev.js');
