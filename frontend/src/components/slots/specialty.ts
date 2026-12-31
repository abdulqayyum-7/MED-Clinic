import {
  Activity,
  Apple,
  Eye,
  HeartPulse,
  type LucideIcon,
  MessagesSquare,
  Smile,
  Sparkles,
  Syringe,
} from 'lucide-react';
import type { Specialty } from '@/lib/api/types';

export const specialtyDetails: Record<Specialty, { icon: LucideIcon; summary: string }> = {
  'General Medicine': { icon: HeartPulse, summary: 'Fever, coughs, headaches and prescriptions' },
  'Mental Health': { icon: MessagesSquare, summary: 'Private one-to-one counselling' },
  Dentistry: { icon: Smile, summary: 'Check-ups, tooth pain and gum care' },
  Dermatology: { icon: Sparkles, summary: 'Acne, rashes, eczema and allergies' },
  'Eye Care': { icon: Eye, summary: 'Vision tests and eye health' },
  Physiotherapy: { icon: Activity, summary: 'Sprains, back pain and sports injuries' },
  Nutrition: { icon: Apple, summary: 'Eating well and managing your diet' },
  Vaccination: { icon: Syringe, summary: 'Seasonal flu vaccine sessions' },
};
