import mongoose from 'mongoose';
import { conflict, invalid, notFound } from '../lib/errors.js';
import { Appointment, presentAppointment, STATUSES, TRANSITIONS } from '../models/appointment.js';
import { ClinicSlot } from '../models/clinic-slot.js';

const WITH_DETAILS = [{ path: 'slot' }, { path: 'student', select: 'name' }];
const APPOINTMENT_NOT_FOUND = 'We could not find that appointment.';

const releasePlace = (slotId) =>
  ClinicSlot.updateOne({ _id: slotId, bookedCount: { $gt: 0 } }, { $inc: { bookedCount: -1 } });

const alreadyBooked = () =>
  conflict('ALREADY_BOOKED', 'You already have an appointment in this slot.');

export async function createAppointment({ studentId, resourceId, reason }) {
  const slot = await ClinicSlot.findOne({ _id: resourceId, active: true }).lean();
  if (!slot) throw notFound('That clinic slot is no longer available.');
  if (slot.startsAt <= new Date()) {
    throw invalid('This slot has already started. Choose a later one.', {
      resourceId: 'This slot has already started.',
    });
  }
  if (await Appointment.exists({ slot: slot._id, student: studentId, holdsPlace: true })) {
    throw alreadyBooked();
  }

  // One conditional update both checks and takes the place, so two simultaneous
  // requests can never both win the last one.
  const reserved = await ClinicSlot.findOneAndUpdate(
    { _id: slot._id, active: true, $expr: { $lt: ['$bookedCount', '$capacity'] } },
    { $inc: { bookedCount: 1 } },
  );
  if (!reserved) {
    throw conflict('SLOT_TAKEN', 'Slot already taken. Please choose another time.');
  }

  try {
    const appointment = await Appointment.create({
      slot: slot._id,
      student: studentId,
      reason,
      history: [{ status: 'pending', by: studentId }],
    });
    return presentAppointment(await appointment.populate(WITH_DETAILS));
  } catch (error) {
    await releasePlace(slot._id);
    throw error?.code === 11000 ? alreadyBooked() : error;
  }
}

export async function listOwnAppointments(studentId) {
  const rows = await Appointment.find({ student: studentId })
    .sort({ createdAt: -1 })
    .populate(WITH_DETAILS)
    .lean();
  return rows.map(presentAppointment);
}

export async function listAppointments({ status, slotId, page, limit }) {
  const scope = slotId ? { slot: slotId } : {};
  const filter = status ? { ...scope, status } : scope;
  const [rows, total, ...counts] = await Promise.all([
    Appointment.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(WITH_DETAILS)
      .lean(),
    Appointment.countDocuments(filter),
    ...STATUSES.map((value) => Appointment.countDocuments({ ...scope, status: value })),
  ]);
  return {
    data: rows.map(presentAppointment),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      counts: Object.fromEntries(STATUSES.map((value, index) => [value, counts[index]])),
    },
  };
}

/**
 * Moves an appointment forward. `ownerId` limits the change to that student's own record.
 */
export async function changeStatus({ id, status, actorId, ownerId }) {
  const scope = { _id: id, ...(ownerId ? { student: ownerId } : {}) };
  const current = mongoose.isValidObjectId(id) ? await Appointment.findOne(scope).lean() : null;
  if (!current) throw notFound(APPOINTMENT_NOT_FOUND);

  if (!TRANSITIONS[current.status].includes(status)) {
    throw conflict(
      'INVALID_TRANSITION',
      `A ${current.status} appointment cannot be changed to ${status}.`,
    );
  }

  const cancelled = status === 'cancelled';
  const updated = await Appointment.findOneAndUpdate(
    { ...scope, status: current.status },
    {
      $set: { status, ...(cancelled ? { holdsPlace: false } : {}) },
      $push: { history: { status, by: actorId, at: new Date() } },
    },
    { returnDocument: 'after' },
  )
    .populate(WITH_DETAILS)
    .lean();
  if (!updated) {
    throw conflict('STATUS_CHANGED', 'This appointment was just updated. Refresh and try again.');
  }

  if (cancelled) {
    await releasePlace(updated.slot._id);
    updated.slot.bookedCount = Math.max(0, updated.slot.bookedCount - 1);
  }
  return presentAppointment(updated);
}
