export const site = {
  name: 'MED Clinic',
  description:
    'Book an appointment with a campus doctor, dentist, counsellor or specialist. See open times and manage your visits online.',
  author: { name: 'Abdul Qayyum', registration: 'FA23-BCS-003' },
  course: 'CSC337 Advanced Web Technologies',
} as const;

/** Public address used in metadata and the sitemap. Vercel supplies its own. */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : (process.env.NEXTAUTH_URL ?? 'http://localhost:3000');
