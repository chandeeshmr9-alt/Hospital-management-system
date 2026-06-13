import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  SquaresFour,
  Buildings,
  Stethoscope,
  Users,
  CalendarCheck,
  Heartbeat,
  CaretLeft,
  Pulse,
  Receipt,
  Pill,
  Package,
  Flask,
  IdentificationCard,
  Bed,
} from '@phosphor-icons/react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

export const NAV = [
  { to: '/', label: 'Dashboard', icon: SquaresFour, end: true },
  { to: '/departments', label: 'Departments', icon: Buildings },
  { to: '/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/staff', label: 'Staff Directory', icon: IdentificationCard },
  { to: '/appointments', label: 'Appointments', icon: CalendarCheck },
  { to: '/vitals', label: 'Vitals Tracking', icon: Pulse },
  { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
  { to: '/inventory', label: 'Pharmacy/Inventory', icon: Package },
  { to: '/lab-reports', label: 'Lab Reports', icon: Flask },
  { to: '/wards', label: 'Ward Management', icon: Bed },
  { to: '/billing', label: 'Billing', icon: Receipt },
];

export function Sidebar() {
  return null;
}
