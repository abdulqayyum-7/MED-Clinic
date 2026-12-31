import { Router } from 'express';
import { z } from 'zod';
import { notFound } from '../lib/errors.js';
import { requireRole } from '../middleware/auth.js';
import { parse } from '../middleware/validate.js';
import { SPECIALTIES } from '../models/clinic-slot.js';
import { listAppointments } from '../services/appointments.js';
import { createSlot, getSlot, listSlots, removeSlot, updateSlot } from '../services/slots.js';
import { objectId, pagination } from './schemas.js';

const listSchema = z.object({
  ...pagination,
  q: z.string().trim().max(80).optional(),
  specialty: z.enum(SPECIALTIES).optional(),
  available: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
});

const text = (label, max) =>
  z.string({ error: `Enter ${label}.` }).trim().min(2, `Enter ${label}.`).max(max, `Use at most ${max} characters.`);

const fields = {
  title: text('a title', 120),
  description: text('a description', 600),
  clinician: text('the clinician’s name', 80),
  specialty: z.enum(SPECIALTIES, { error: 'Choose a specialty.' }),
  location: text('a location', 120),
  startsAt: z.coerce
    .date({ error: 'Choose a start time.' })
    .refine((date) => date > new Date(), 'Start time must be in the future.'),
  endsAt: z.coerce.date({ error: 'Choose an end time.' }),
  capacity: z.coerce
    .number({ error: 'Enter the number of places.' })
    .int('Use a whole number.')
    .min(1, 'Offer at least 1 place.')
    .max(200, 'Offer at most 200 places.'),
};

const createSchema = z.object(fields).refine((slot) => slot.endsAt > slot.startsAt, {
  path: ['endsAt'],
  message: 'End time must be after the start time.',
});
const updateSchema = z.object(fields).partial();

export const resourceRoutes = Router();

resourceRoutes.get('/', async (req, res) => {
  res.json(await listSlots(parse(listSchema, req.query)));
});

resourceRoutes.get('/:id', async (req, res) => {
  res.json({ data: await getSlot(req.params.id) });
});

resourceRoutes.post('/', requireRole('staff'), async (req, res) => {
  res.status(201).json({ data: await createSlot(parse(createSchema, req.body)) });
});

resourceRoutes.patch('/:id', requireRole('staff'), async (req, res) => {
  res.json({ data: await updateSlot(req.params.id, parse(updateSchema, req.body)) });
});

resourceRoutes.delete('/:id', requireRole('staff'), async (req, res) => {
  await removeSlot(req.params.id);
  res.status(204).end();
});

resourceRoutes.get('/:id/bookings', requireRole('staff'), async (req, res) => {
  if (!objectId.safeParse(req.params.id).success) throw notFound('We could not find that clinic slot.');
  const query = parse(z.object(pagination), req.query);
  res.json(await listAppointments({ ...query, slotId: req.params.id }));
});
