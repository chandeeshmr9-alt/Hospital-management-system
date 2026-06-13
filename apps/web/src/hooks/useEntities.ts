import { useQuery } from '@tanstack/react-query';
import { getData } from '@/api/client';
import { makeListHook, makeDetailHook, makeMutations } from './crud';
import type { 
  Department, Doctor, Patient, Appointment, DashboardStats,
  InventoryItem, LabReport, Staff, Ward, BedAssignment
} from '@/types';

// ── Departments ──────────────────────────────────────────
export const useDepartments = makeListHook<Department>('departments');
export const useDepartment = makeDetailHook<Department>('departments');
export const departmentMutations = makeMutations<Department>('departments', 'Department');

// ── Doctors ──────────────────────────────────────────────
export const useDoctors = makeListHook<Doctor>('doctors');
export const useDoctor = makeDetailHook<Doctor & { appointments: Appointment[] }>('doctors');
export const doctorMutations = makeMutations<Doctor>('doctors', 'Doctor');

// ── Patients ─────────────────────────────────────────────
export const usePatients = makeListHook<Patient>('patients');
export const usePatient = makeDetailHook<Patient & { appointments: Appointment[] }>('patients');
export const patientMutations = makeMutations<Patient>('patients', 'Patient');

// ── Staff ────────────────────────────────────────────────
export const useStaff = makeListHook<Staff>('staff');
export const staffMutations = makeMutations<Staff>('staff', 'Staff Member');

// ── Appointments ─────────────────────────────────────────
export const useAppointments = makeListHook<Appointment>('appointments');
export const useAppointment = makeDetailHook<Appointment>('appointments');
export const appointmentMutations = makeMutations<Appointment>('appointments', 'Appointment');

// ── Inventory ────────────────────────────────────────────
export const useInventory = makeListHook<InventoryItem>('inventory');
export const inventoryMutations = makeMutations<InventoryItem>('inventory', 'Inventory Item');

// ── Lab Reports ──────────────────────────────────────────
export const useLabReports = makeListHook<LabReport>('lab-reports');
export const labReportMutations = makeMutations<LabReport>('lab-reports', 'Lab Report');

// ── Wards & Beds ─────────────────────────────────────────
export const useWards = makeListHook<Ward>('wards');
export const useBedAssignments = makeListHook<BedAssignment>('wards/assignments');

// ── Vitals ───────────────────────────────────────────────
export const useVitals = (patientId?: number) => {
  return useQuery({
    queryKey: ['vitals', patientId],
    queryFn: () => getData<any[]>(`/vitals/patient/${patientId}`),
    enabled: !!patientId,
  });
};
export const vitalsMutations = makeMutations<any>('vitals', 'Vitals');

// ── Prescriptions ────────────────────────────────────────
export const usePrescriptions = (appointmentId?: number) => {
  return useQuery({
    queryKey: ['prescriptions', appointmentId],
    queryFn: () => getData<any[]>(`/prescriptions/appointment/${appointmentId}`),
    enabled: !!appointmentId,
  });
};
export const prescriptionMutations = makeMutations<any>('prescriptions', 'Prescription');

// ── Dashboard stats ──────────────────────────────────────
export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => getData<DashboardStats>('/appointments/stats'),
    staleTime: 15_000,
  });
}
