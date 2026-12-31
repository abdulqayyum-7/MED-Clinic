import { invalid } from '../lib/errors.js';

/** Parses input with a Zod schema and reports one message per field as a 422. */
export function parse(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  const details = {};
  for (const issue of result.error.issues) {
    details[issue.path.join('.') || 'body'] ??= issue.message;
  }
  throw invalid('Check the highlighted fields.', details);
}
