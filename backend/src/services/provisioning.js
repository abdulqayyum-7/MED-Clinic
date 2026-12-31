import { logger } from '../lib/logger.js';
import { Appointment } from '../models/appointment.js';
import { ClinicSlot } from '../models/clinic-slot.js';
import { User } from '../models/user.js';
import { hashPassword } from './auth.js';

const DAYS_AHEAD = 14;
const CLINIC_UTC_OFFSET = '+05:00'; // Pakistan Standard Time, no daylight saving
const DAY_MS = 24 * 60 * 60 * 1000;

/** The accounts named in the exam paper. */
const ACCOUNTS = [
  { username: 'student1', name: 'Ayesha Khan', role: 'student', password: 'pass1234' },
  { username: 'staff1', name: 'Bilal Hussain', role: 'staff', password: 'pass1234' },
];

/** The weekly clinic timetable. `days` uses 1 for Monday to 5 for Friday. */
const TIMETABLE = [
  {
    title: 'General consultation',
    description:
      'For a new or ongoing health concern, such as fever, a persistent cough, headaches or stomach trouble. The doctor can also renew a prescription or refer you to a specialist.',
    clinician: 'Dr. Sara Ahmed',
    specialty: 'General Medicine',
    location: 'Health Centre, Room 101',
    days: [1, 2, 3, 4, 5],
    times: ['09:00', '10:00', '11:30'],
    minutes: 20,
    capacity: 1,
  },
  {
    title: 'Dental check-up',
    description:
      'A routine examination of your teeth and gums, with advice on any treatment you need. Mention tooth pain or sensitivity when you book.',
    clinician: 'Dr. Omar Malik',
    specialty: 'Dentistry',
    location: 'Health Centre, Room 104',
    days: [1, 3, 5],
    times: ['10:30', '14:00'],
    minutes: 30,
    capacity: 1,
  },
  {
    title: 'Skin consultation',
    description:
      'Assessment of acne, rashes, eczema, allergies or changes to a mole. Come without make-up or cream on the affected area if you can.',
    clinician: 'Dr. Hina Shah',
    specialty: 'Dermatology',
    location: 'Health Centre, Room 106',
    days: [2, 4],
    times: ['09:30', '12:00', '15:00'],
    minutes: 20,
    capacity: 1,
  },
  {
    title: 'Eye examination',
    description:
      'A vision test and eye health check. Bring your current glasses or contact lens prescription if you have one.',
    clinician: 'Dr. Kamran Yousaf',
    specialty: 'Eye Care',
    location: 'Health Centre, Room 108',
    days: [2, 5],
    times: ['11:00', '14:30'],
    minutes: 30,
    capacity: 1,
  },
  {
    title: 'One-to-one counselling',
    description:
      'A private conversation with a counsellor about stress, anxiety, low mood, relationships or study pressure. You decide what to talk about.',
    clinician: 'Ms. Nadia Rauf',
    specialty: 'Mental Health',
    location: 'Student Support, Room 12',
    days: [1, 2, 4],
    times: ['10:00', '13:30', '15:30'],
    minutes: 50,
    capacity: 1,
  },
  {
    title: 'Nutrition advice',
    description:
      'Practical help with eating well on campus, managing weight, or a diet for a medical condition. A short food diary from the past few days is useful.',
    clinician: 'Ms. Zainab Iqbal',
    specialty: 'Nutrition',
    location: 'Health Centre, Room 103',
    days: [3],
    times: ['11:00', '12:00', '14:00'],
    minutes: 30,
    capacity: 1,
  },
  {
    title: 'Sports injury assessment',
    description:
      'Assessment of a sprain, strain, or back and joint pain, with exercises to help you recover. Wear loose clothing.',
    clinician: 'Mr. Faisal Mehmood',
    specialty: 'Physiotherapy',
    location: 'Sports Complex, Treatment Room',
    days: [1, 4],
    times: ['14:30', '15:30'],
    minutes: 40,
    capacity: 1,
  },
  {
    title: 'Seasonal flu vaccination',
    description:
      'A quick flu vaccine session with a nurse. Please stay for 15 minutes afterwards. Tell us when booking if you have any allergies.',
    clinician: 'Nurse Rabia Aslam',
    specialty: 'Vaccination',
    location: 'Health Centre, Treatment Room',
    days: [3, 5],
    times: ['12:30'],
    minutes: 60,
    capacity: 12,
  },
];

async function ensureAccounts() {
  for (const { password, ...account } of ACCOUNTS) {
    if (await User.exists({ username: account.username })) continue;
    await User.updateOne(
      { username: account.username },
      { $setOnInsert: { ...account, passwordHash: await hashPassword(password) } },
      { upsert: true },
    );
  }
}

/** Publishes the timetable for the days ahead. Existing slots, even removed ones, are untouched. */
async function ensureTimetable() {
  const operations = [];
  for (let offset = 1; offset <= DAYS_AHEAD; offset += 1) {
    const date = new Date(Date.now() + offset * DAY_MS).toLocaleDateString('en-CA', {
      timeZone: 'Asia/Karachi',
    });
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();

    for (const { days, times, minutes, ...details } of TIMETABLE) {
      if (!days.includes(weekday)) continue;
      for (const time of times) {
        const startsAt = new Date(`${date}T${time}:00${CLINIC_UTC_OFFSET}`);
        const slot = { ...details, startsAt, endsAt: new Date(startsAt.getTime() + minutes * 60_000) };
        operations.push({
          updateOne: {
            filter: { clinician: slot.clinician, startsAt },
            update: { $setOnInsert: { ...slot, bookedCount: 0, active: true } },
            upsert: true,
          },
        });
      }
    }
  }
  const result = await ClinicSlot.bulkWrite(operations, { ordered: false });
  return result.upsertedCount;
}

export async function provision() {
  await Promise.all([User.init(), ClinicSlot.init(), Appointment.init()]);
  await ensureAccounts();
  const published = await ensureTimetable();
  logger.info({ published }, 'clinic timetable checked');
}
