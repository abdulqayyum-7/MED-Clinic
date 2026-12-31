import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { HttpError } from '../lib/errors.js';
import { parse } from '../middleware/validate.js';
import { login, registerStudent } from '../services/auth.js';

const username = z
  .string({ error: 'Enter your username.' })
  .trim()
  .toLowerCase()
  .min(1, 'Enter your username.')
  .max(30, 'Use at most 30 characters.');

const loginSchema = z.object({
  username,
  password: z.string({ error: 'Enter your password.' }).min(1, 'Enter your password.').max(72),
});

const registerSchema = z.object({
  username: username.regex(
    /^[a-z0-9][a-z0-9._-]{2,}$/,
    'Use at least 3 letters or numbers. Dots, dashes and underscores are allowed.',
  ),
  name: z.string({ error: 'Enter your full name.' }).trim().min(2, 'Enter your full name.').max(80),
  password: z
    .string({ error: 'Choose a password.' })
    .min(8, 'Use at least 8 characters.')
    .max(72, 'Use at most 72 characters.'),
});

// Keyed by username, not address: requests arrive through the web server, so every
// visitor shares one address. Only failed attempts count.
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => String(req.body?.username ?? '').trim().toLowerCase().slice(0, 30),
  handler: () => {
    throw new HttpError(429, 'TOO_MANY_ATTEMPTS', 'Too many attempts. Try again in 10 minutes.');
  },
});

export const authRoutes = Router();

authRoutes.post('/login', loginLimiter, async (req, res) => {
  res.json(await login(parse(loginSchema, req.body)));
});

authRoutes.post('/register', async (req, res) => {
  res.status(201).json(await registerStudent(parse(registerSchema, req.body)));
});
