import { Router } from 'express';
import { z } from 'zod';
import { requireRole } from '../middleware/auth.js';
import { parse } from '../middleware/validate.js';
import { STATUSES } from '../models/appointment.js';
import {
  changeStatus,
  createAppointment,
  listAppointments,
  listOwnAppointments,
} from '../services/appointments.js';
import { objectId, pagination } from './schemas.js';

const createSchema = z.object({
  resourceId: objectId,
  reason: z
    .string({ error: 'Tell us the reason for your visit.' })
    .trim()
    .min(5, 'Tell us the reason for your visit in a few words.')
    .max(500, 'Use at most 500 characters.'),
});
const listSchema = z.object({ ...pagination, status: z.enum(STATUSES).optional() });
const statusSchema = z.object({ status: z.enum(STATUSES, { error: 'Choose a valid status.' }) });

export const bookingRoutes = Router();

bookingRoutes.post('/', requireRole('student'), async (req, res) => {
  const input = parse(createSchema, req.body);
  res.status(201).json({ data: await createAppointment({ ...input, studentId: req.user.id }) });
});

bookingRoutes.get('/mine', requireRole('student'), async (req, res) => {
  res.json({ data: await listOwnAppointments(req.user.id) });
});

bookingRoutes.get('/', requireRole('staff'), async (req, res) => {
  res.json(await listAppointments(parse(listSchema, req.query)));
});

bookingRoutes.patch('/:id/status', requireRole('staff'), async (req, res) => {
  const { status } = parse(statusSchema, req.body);
  res.json({ data: await changeStatus({ id: req.params.id, status, actorId: req.user.id }) });
});

/** Students withdraw their own appointment here. PATCH /status stays staff-only. */
bookingRoutes.post('/:id/cancel', requireRole('student'), async (req, res) => {
  const { id } = req.user;
  res.json({
    data: await changeStatus({ id: req.params.id, status: 'cancelled', actorId: id, ownerId: id }),
  });
});
