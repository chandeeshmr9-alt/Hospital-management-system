import { useState } from 'react';
import { Pulse, Plus, Thermometer, Heartbeat, Drop } from '@phosphor-icons/react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Field';
import { usePatients, vitalsMutations, useVitals } from '@/hooks/useEntities';
import { toast } from '@/components/ui/Toaster';

export function Vitals() {
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ heart_rate: '', blood_pressure: '', temperature: '' });

  const { data: patients } = usePatients({ limit: 100 });
  const { data: vitals, isLoading } = useVitals(selectedPatientId ?? undefined);
  const { useCreate } = vitalsMutations;
  const create = useCreate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) return;
    
    create.mutate({
      patient_id: selectedPatientId,
      heart_rate: Number(form.heart_rate) || null,
      blood_pressure: form.blood_pressure || null,
      temperature: Number(form.temperature) || null,
    }, {
      onSuccess: () => {
        setOpen(false);
        setForm({ heart_rate: '', blood_pressure: '', temperature: '' });
        toast.success('Vitals recorded');
      }
    });
  };

  const columns: Column<any>[] = [
    { key: 'recorded_at', header: 'Date/Time', render: (v) => new Date(v.recorded_at).toLocaleString() },
    { 
      key: 'heart_rate', 
      header: 'Heart Rate', 
      render: (v) => (
        <div className="flex items-center gap-2">
          <Heartbeat size={16} className="text-status-error" />
          <span>{v.heart_rate ? `${v.heart_rate} bpm` : '—'}</span>
        </div>
      )
    },
    { 
      key: 'blood_pressure', 
      header: 'BP', 
      render: (v) => (
        <div className="flex items-center gap-2">
          <Drop size={16} className="text-sky-primary" />
          <span>{v.blood_pressure || '—'}</span>
        </div>
      )
    },
    { 
      key: 'temperature', 
      header: 'Temp', 
      render: (v) => (
        <div className="flex items-center gap-2">
          <Thermometer size={16} className="text-status-warning" />
          <span>{v.temperature ? `${v.temperature}°C` : '—'}</span>
        </div>
      )
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Clinical"
        title="Vitals Tracking"
        description="Monitor patient vital signs over time."
        actions={
          <Button 
            disabled={!selectedPatientId} 
            icon={<Plus size={16} weight="bold" />} 
            onClick={() => setOpen(true)}
          >
            Record Vitals
          </Button>
        }
      />

      <div className="mb-6 flex items-center gap-4">
        <div className="w-full max-w-xs">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
            Select Patient
          </label>
          <select 
            className="w-full rounded-md border border-line bg-surface-base px-3 py-2 text-sm outline-none focus-gold"
            value={selectedPatientId ?? ''}
            onChange={(e) => setSelectedPatientId(Number(e.target.value))}
          >
            <option value="">Choose a patient...</option>
            {patients?.data.map(p => (
              <option key={p.patient_id} value={p.patient_id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedPatientId ? (
        <DataTable
          columns={columns}
          rows={vitals ?? []}
          loading={isLoading}
          rowKey={(v) => v.vitals_id}
          empty={<EmptyState icon={<Pulse size={28} />} title="No vitals recorded" message="Start by recording the patient's first set of vitals." />}
        />
      ) : (
        <div className="rounded-lg border-2 border-dashed border-line p-12 text-center">
          <Pulse size={48} className="mx-auto mb-4 text-ink-muted opacity-20" />
          <h3 className="text-lg font-bold text-ink-secondary">No Patient Selected</h3>
          <p className="text-sm text-ink-muted">Select a patient above to view their clinical history.</p>
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Record Vitals"
        subtitle="Clinical measurements for the current visit"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} loading={create.isPending}>Save Vitals</Button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Heart Rate (bpm)" 
              type="number" 
              value={form.heart_rate} 
              onChange={(e) => setForm({ ...form, heart_rate: e.target.value })} 
              placeholder="e.g. 72" 
            />
            <Input 
              label="Temperature (°C)" 
              type="number" 
              step="0.1" 
              value={form.temperature} 
              onChange={(e) => setForm({ ...form, temperature: e.target.value })} 
              placeholder="e.g. 36.6" 
            />
          </div>
          <Input 
            label="Blood Pressure" 
            value={form.blood_pressure} 
            onChange={(e) => setForm({ ...form, blood_pressure: e.target.value })} 
            placeholder="e.g. 120/80" 
          />
        </form>
      </Modal>
    </div>
  );
}
