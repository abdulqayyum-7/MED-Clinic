const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

function required(name, developmentValue) {
  const value = process.env[name]?.trim();
  if (value) return value;
  if (!isProduction) return developmentValue;
  throw new Error(`Missing required environment variable ${name}`);
}

export const config = Object.freeze({
  isProduction,
  port: Number(process.env.PORT) || 4000,
  mongoUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/med_clinic'),
  jwtSecret: required('JWT_SECRET', 'local-development-only-secret'),
  jwtTtl: '12h',
  autoProvision: process.env.AUTO_PROVISION !== 'false',
  logLevel: process.env.LOG_LEVEL || 'info',
});
