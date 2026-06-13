import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { Departments } from '@/pages/Departments';
import { Doctors } from '@/pages/Doctors';
import { Patients } from '@/pages/Patients';
import { Appointments } from '@/pages/Appointments';
import { Vitals } from '@/pages/Vitals';
import { Prescriptions } from '@/pages/Prescriptions';
import { Inventory } from '@/pages/Inventory';
import { LabReports } from '@/pages/LabReports';
import { Staff } from '@/pages/Staff';
import { Wards } from '@/pages/Wards';
import { Billing } from '@/pages/Billing';
import { NotFound } from '@/pages/NotFound';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = useAppStore((s) => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const token = useAppStore((s) => s.token);

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/" replace /> : <Login />} />
      <Route
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/vitals" element={<Vitals />} />
        <Route path="/prescriptions" element={<Prescriptions />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/lab-reports" element={<LabReports />} />
        <Route path="/wards" element={<Wards />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
