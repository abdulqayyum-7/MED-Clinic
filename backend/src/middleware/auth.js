import { forbidden, unauthorized } from '../lib/errors.js';
import { verifyAccessToken } from '../services/auth.js';

/** Requires a valid bearer token from one of the given roles. */
export const requireRole = (...roles) => (req, _res, next) => {
  const token = /^Bearer (.+)$/i.exec(req.get('authorization') ?? '')?.[1];
  if (!token) throw unauthorized();
  const user = verifyAccessToken(token);
  if (!roles.includes(user.role)) throw forbidden();
  req.user = user;
  next();
};
