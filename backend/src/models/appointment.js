import mongoose from 'mongoose';
import { presentSlot } from './clinic-slot.js';

export const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

/** Statuses only ever move forward. An empty list marks a final status. */
export const TRANSITIONS = Object.freeze({
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
});

/** Booking B: one student's claim on one clinic slot. */
const appointmentSchema = new mongoose.Schema(
  {
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'ClinicSlot', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: STATUSES, default: 'pending', required: true },
    holdsPlace: { type: Boolean, default: true, required: true },
    history: [
      {
        _id: false,
        status: { type: String, enum: STATUSES, required: true },
        at: { type: Date, default: Date.now },
        by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      },
    ],
  },
  { timestamps: true },
);

appointmentSchema.index({ student: 1, createdAt: -1 });
appointmentSchema.index({ status: 1, createdAt: -1 });
// A student can hold at most one place in a slot, even with simultaneous requests.
appointmentSchema.index(
  { slot: 1, student: 1 },
  { unique: true, partialFilterExpression: { holdsPlace: true } },
);

export const Appointment = mongoose.model('Appointment', appointmentSchema);

/** Expects `slot` and `student` to be populated. */
export const presentAppointment = (appointment) => ({
  id: String(appointment._id),
  status: appointment.status,
  reason: appointment.reason,
  createdAt: appointment.createdAt,
  updatedAt: appointment.updatedAt,
  resource: presentSlot(appointment.slot),
  student: { id: String(appointment.student._id), name: appointment.student.name },
});
