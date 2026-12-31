export type Role = 'student' | 'staff';

export const SPECIALTIES = [
  'General Medicine',
  'Dentistry',
  'Dermatology',
  'Eye Care',
  'Mental Health',
  'Nutrition',
  'Physiotherapy',
  'Vaccination',
] as const;
export type Specialty = (typeof SPECIALTIES)[number];

/** Resource A: a clinic slot. */
export interface ClinicSlot {
  id: string;
  title: string;
  description: string;
  clinician: string;
  specialty: Specialty;
  location: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  available: number;
}

export const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const;
export type AppointmentStatus = (typeof STATUSES)[number];

/** Booking B: an appointment in a clinic slot. */
export interface Appointment {
  id: string;
  status: AppointmentStatus;
  reason: string;
  createdAt: string;
  updatedAt: string;
  resource: ClinicSlot;
  student: { id: string; name: string };
  /** Set only on the entry shown while the request is still on its way. */
  isSending?: boolean;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface Paginated<T, M extends PageMeta = PageMeta> {
  data: T[];
  meta: M;
}
export type AppointmentPage = Paginated<
  Appointment,
  PageMeta & { counts: Record<AppointmentStatus, number> }
>;
export interface Single<T> {
  data: T;
}

export interface NewAppointment {
  resourceId: string;
  reason: string;
}
export type SlotInput = Omit<ClinicSlot, 'id' | 'available'>;

export interface LoginResult {
  accessToken: string;
  user: { id: string; username: string; name: string; role: Role };
}
