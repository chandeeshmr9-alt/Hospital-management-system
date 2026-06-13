import { useState } from 'react';
import { Pill, Plus, CalendarCheck, Clock, Flask } from '@phosphor-icons/react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Field';
import { useAppointments, prescriptionMutations, usePrescriptions } from '@/hooks/useEntities';
import { toast } from '@/components/ui/Toaster';

export function Prescriptions() {
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ medication_name: '', dosage: '', frequency: '', duration: '' });

  const { data: appointments } = useAppointments({ limit: 100 });
  const { data: prescriptions, isLoading } = usePrescriptions(selectedAppointmentId ?? undefined);
  const { useCreate } = prescriptionMutations;
  const create = useCreate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointmentId) return;
    
    create.mutate({
      appointment_id: selectedAppointmentId,
      ...form
    }, {
      onSuccess: () => {
        setOpen(false);
        setForm({ medication_name: '', dosage: '', frequency: '', duration: '' });
        toast.success('Prescription added');
      }
    });
  };

  const columns: Column<any>[] = [
    { 
      key: 'medication_name', 
      header: 'Medication', 
      render: (p) => (
        <div className="flex items-center gap-2">
          <Flask size={16} className="text-gold-dark" />
          <span className="font-bold text-ink">{p.medication_name}</span>
        </div>
      )
    },
    { key: 'dosage', header: 'Dosage' },
    { 
      key: 'frequency', 
      header: 'Frequency',
      render: (p) => (
        <div className="flex items-center gap-1.5 text-ink-secondary">
          <Clock size={14} />
          <span>{p.frequency}</span>
        </div>
      )
    },
    { key: 'duration', header: 'Duration', render: (p) => <span className="text-ink-muted">{p.duration || '—'}</span> },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Clinical"
        title="Prescriptions"
        description="Manage patient medications and dosages."
        actions={
          <Button 
            disabled={!selectedAppointmentId} 
            icon={<Plus size={16} weight="bold" />} 
            onClick={() => setOpen(true)}
          >
            New Prescription
          </Button>
        }
      />

      <div className="mb-6 flex items-center gap-4">
        <div className="w-full max-w-md">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Select Appointment
          </label>
          <select 
            className="w-full rounded-md border border-line bg-surface-base px-3 py-2 text-sm outline-none focus-gold"
            value={selectedAppointmentId ?? ''}
            onChange={(e) => setSelectedAppointmentId(Number(e.target.value))}
          >
            <option value="">Choose an appointment...</option>
            {appointments?.data.map(a => (
              <option key={a.appointment_id} value={a.appointment_id}>
                #{a.appointment_id} — {a.patient_name} with {a.doctor_name} ({a.appointment_date})
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedAppointmentId ? (
        <DataTable
          columns={columns}
          rows={prescriptions ?? []}
          loading={isLoading}
          rowKey={(p) => p.prescription_id}
          empty={<EmptyState icon={<Pill size={28} />} title="No prescriptions" message="No medications have been prescribed for this appointment." />}
        />
      ) : (
        <div className="rounded-lg border-2 border-dashed border-line p-12 text-center">
          <Pill size={48} className="mx-auto mb-4 text-ink-muted opacity-20" />
          <h3 className="text-lg font-bold text-ink-secondary">No Appointment Selected</h3>
          <p className="text-sm text-ink-muted">Select an appointment above to view or add prescriptions.</p>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New Prescription"
        subtitle="Add medication details for this visit"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} loading={create.isPending}>Add Medication</Button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4">
          <Input 
            label="Medication Name" 
            required 
            value={form.medication_name} 
            onChange={(e) => setForm({ ...form, medication_name: e.target.value })} 
            placeholder="e.g. Amoxicillin" 
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Dosage" 
              required 
              value={form.dosage} 
              onChange={(e) => setForm({ ...form, dosage: e.target.value })} 
              placeholder="e.g. 500mg" 
            />
            <Input 
              label="Frequency" 
              required 
              value={form.frequency} 
              onChange={(e) => setForm({ ...form, frequency: e.target.value })} 
              placeholder="e.g. Twice daily" 
            />
          </div>
          <Input 
            label="Duration" 
            value={form.duration} 
            onChange={(e) => setForm({ ...form, duration: e.target.value })} 
            placeholder="e.g. 7 days" 
          />
        </form>
      </Modal>
    </div>
  );
}
