import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { conflict, unauthorized } from '../lib/errors.js';
import { presentUser, User } from '../models/user.js';

const HASH_ROUNDS = 10;
// Compared against when the username is unknown, so both failures take equally long.
const UNKNOWN_USER_HASH = bcrypt.hashSync('unknown-user', HASH_ROUNDS);

const issueSession = (user) => ({
  accessToken: jwt.sign({ name: user.name, role: user.role }, config.jwtSecret, {
    subject: String(user._id),
    expiresIn: config.jwtTtl,
  }),
  user: presentUser(user),
});

export const hashPassword = (password) => bcrypt.hash(password, HASH_ROUNDS);

export async function login({ username, password }) {
  const user = await User.findOne({ username }).select('+passwordHash').lean();
  const matches = await bcrypt.compare(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
  if (!user || !matches) throw unauthorized('The username or password is incorrect.');
  return issueSession(user);
}

/** Public sign-up always creates a student. Staff accounts are provisioned separately. */
export async function registerStudent({ username, name, password }) {
  try {
    const user = await User.create({
      username,
      name,
      passwordHash: await hashPassword(password),
      role: 'student',
    });
    return issueSession(user);
  } catch (error) {
    if (error?.code === 11000) {
      throw conflict('USERNAME_TAKEN', 'That username is already in use. Choose another one.');
    }
    throw error;
  }
}

export function verifyAccessToken(token) {
  try {
    const claims = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    return { id: claims.sub, name: claims.name, role: claims.role };
  } catch {
    throw unauthorized('Your session has expired. Sign in again.');
  }
}
