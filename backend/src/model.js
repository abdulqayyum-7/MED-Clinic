import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student','staff','admin'], required: true, default: 'student' },
}, { timestamps: true });

const slotSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  clinician: { type: String, required: true, trim: true },
  specialty: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  capacity: { type: Number, required: true, min: 1 },
  bookedCount: { type: Number, default: 0, min: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });
slotSchema.index({ startsAt: 1, active: 1 });

const appointmentSchema = new mongoose.Schema({
  slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ClinicSlot', required: true, index: true },
  studentId: { type: String, required: true, index: true },
  studentName: { type: String, required: true },
  reason: { type: String, required: true, maxlength: 500 },
  status: { type: String, enum: ['pending','confirmed','completed','cancelled'], default: 'pending', index: true },
  statusHistory: [{ status: String, at: { type: Date, default: Date.now }, by: String }]
}, { timestamps: true });
appointmentSchema.index({ slotId: 1, status: 1 });

export const ClinicSlot = mongoose.models.ClinicSlot || mongoose.model('ClinicSlot', slotSchema);
export const Appointment = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
export const User = mongoose.models.User || mongoose.model('User', userSchema);
