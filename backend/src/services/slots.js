import mongoose from 'mongoose';
import { conflict, invalid, notFound } from '../lib/errors.js';
import { Appointment } from '../models/appointment.js';
import { ClinicSlot, presentSlot } from '../models/clinic-slot.js';

const SLOT_NOT_FOUND = 'We could not find that clinic slot.';
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const duplicateSlot = (error) => {
  if (error?.code !== 11000) return error;
  return conflict('CLINICIAN_BUSY', 'This clinician already has a slot at that start time.');
};

/** Upcoming, published slots in date order. */
export async function listSlots({ page, limit, q, specialty, available }) {
  const filter = { active: true, startsAt: { $gt: new Date() } };
  if (specialty) filter.specialty = specialty;
  if (available) filter.$expr = { $lt: ['$bookedCount', '$capacity'] };
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = ['title', 'clinician', 'specialty', 'location'].map((key) => ({ [key]: pattern }));
  }

  const [slots, total] = await Promise.all([
    ClinicSlot.find(filter)
      .sort({ startsAt: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ClinicSlot.countDocuments(filter),
  ]);

  return {
    data: slots.map(presentSlot),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getSlot(id) {
  const slot = mongoose.isValidObjectId(id)
    ? await ClinicSlot.findOne({ _id: id, active: true }).lean()
    : null;
  if (!slot) throw notFound(SLOT_NOT_FOUND);
  return presentSlot(slot);
}

export async function createSlot(input) {
  try {
    return presentSlot(await ClinicSlot.create(input));
  } catch (error) {
    throw duplicateSlot(error);
  }
}

export async function updateSlot(id, changes) {
  const current = mongoose.isValidObjectId(id)
    ? await ClinicSlot.findOne({ _id: id, active: true }).lean()
    : null;
  if (!current) throw notFound(SLOT_NOT_FOUND);

  const startsAt = changes.startsAt ?? current.startsAt;
  const endsAt = changes.endsAt ?? current.endsAt;
  if (endsAt <= startsAt) {
    throw invalid('Check the highlighted fields.', { endsAt: 'End time must be after the start time.' });
  }

  // The capacity check is part of the update, so a booking made meanwhile cannot slip past it.
  const filter = { _id: id, active: true };
  if (changes.capacity !== undefined) filter.bookedCount = { $lte: changes.capacity };

  try {
    const updated = await ClinicSlot.findOneAndUpdate(filter, { $set: changes }, {
      returnDocument: 'after',
      runValidators: true,
    }).lean();
    if (!updated) {
      throw conflict('CAPACITY_IN_USE', 'Capacity cannot be lower than the places already booked.');
    }
    return presentSlot(updated);
  } catch (error) {
    throw duplicateSlot(error);
  }
}

/** Unpublishes a slot. The record stays so that past appointments keep their details. */
export async function removeSlot(id) {
  if (!mongoose.isValidObjectId(id)) throw notFound(SLOT_NOT_FOUND);
  const open = await Appointment.exists({ slot: id, status: { $in: ['pending', 'confirmed'] } });
  if (open) {
    throw conflict('SLOT_HAS_APPOINTMENTS', 'Complete or cancel the appointments in this slot first.');
  }
  const removed = await ClinicSlot.findOneAndUpdate(
    { _id: id, active: true },
    { $set: { active: false } },
  );
  if (!removed) throw notFound(SLOT_NOT_FOUND);
}
