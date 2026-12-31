import mongoose from 'mongoose';

export const ROLES = ['student', 'staff'];

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'student', required: true },
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);

export const presentUser = (user) => ({
  id: String(user._id),
  username: user.username,
  name: user.name,
  role: user.role,
});
