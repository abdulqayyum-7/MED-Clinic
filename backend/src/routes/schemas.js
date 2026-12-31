import { z } from 'zod';

export const objectId = z
  .string({ error: 'Choose a clinic slot.' })
  .regex(/^[a-f\d]{24}$/i, 'Choose a clinic slot.');

export const pagination = {
  page: z.coerce.number().int().min(1, 'Page starts at 1.').max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50, 'Limit is at most 50.').default(12),
};
