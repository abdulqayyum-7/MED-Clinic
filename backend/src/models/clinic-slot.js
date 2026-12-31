import mongoose from 'mongoose';

export const SPECIALTIES = [
  'General Medicine',
  'Dentistry',
  'Dermatology',
  'Eye Care',
  'Mental Health',
  'Nutrition',
  'Physiotherapy',
  'Vaccination',
];

/** Resource A: a bookable period with one clinician. */
const clinicSlotSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 600 },
    clinician: { type: String, required: true, trim: true, maxlength: 80 },
    specialty: { type: String, required: true, enum: SPECIALTIES },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    capacity: { type: Number, required: true, min: 1 },
    bookedCount: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

clinicSlotSchema.index({ active: 1, startsAt: 1 });
// A clinician cannot be published twice for the same start time.
clinicSlotSchema.index({ clinician: 1, startsAt: 1 }, { unique: true });

export const ClinicSlot = mongoose.model('ClinicSlot', clinicSlotSchema);

export const presentSlot = (slot) => ({
  id: String(slot._id),
  title: slot.title,
  description: slot.description,
  clinician: slot.clinician,
  specialty: slot.specialty,
  location: slot.location,
  startsAt: slot.startsAt,
  endsAt: slot.endsAt,
  capacity: slot.capacity,
  available: Math.max(0, slot.capacity - slot.bookedCount),
});
