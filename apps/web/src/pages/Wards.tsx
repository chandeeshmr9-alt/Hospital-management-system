import { Bed, Plus } from '@phosphor-icons/react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useWards, useBedAssignments } from '@/hooks/useEntities';
import type { Ward, BedAssignment } from '@/types';

export function Wards() {
  const { data: wards, isLoading: loadingWards } = useWards();
  const { data: assignments, isLoading: loadingAssignments } = useBedAssignments({ limit: 50 });

  const wardColumns: Column<Ward>[] = [
    { key: 'ward_name', header: 'Ward Name', render: (w) => <span className="font-medium text-ink">{w.ward_name}</span> },
    { key: 'ward_type', header: 'Type', render: (w) => <Badge tone="gold">{w.ward_type}</Badge> },
    { key: 'total_beds', header: 'Total Beds', align: 'right' },
    { key: 'available_beds', header: 'Available', align: 'right', render: (w) => (
      <span className={w.available_beds === 0 ? 'text-status-error font-bold' : 'text-status-success font-bold'}>
        {w.available_beds}
      </span>
    )},
  ];

  const assignmentColumns: Column<BedAssignment>[] = [
    { key: 'patient_name', header: 'Patient', render: (a) => <span className="font-medium text-ink">{a.patient_name}</span> },
    { key: 'ward_name', header: 'Ward' },
    { key: 'bed_number', header: 'Bed #' },
    { key: 'admission_date', header: 'Admission Date' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Facilities"
          title="Ward Management"
          description="Overview of hospital wards and bed availability."
          actions={<Button icon={<Plus size={16} weight="bold" />}>New Ward</Button>}
        />
        <DataTable
          columns={wardColumns}
          rows={wards?.data ?? []}
          loading={loadingWards}
          rowKey={(w) => w.ward_id}
          empty={<EmptyState icon={<Bed size={28} />} title="No wards" message="No hospital wards have been configured." />}
        />
      </div>

      <div>
        <PageHeader
          title="Current Admissions"
          description="Tracking patients currently admitted to beds."
        />
        <DataTable
          columns={assignmentColumns}
          rows={assignments?.data ?? []}
          loading={loadingAssignments}
          rowKey={(a) => a.assignment_id}
          empty={<EmptyState icon={<Bed size={28} />} title="No active admissions" message="There are currently no patients admitted to wards." />}
        />
      </div>
    </div>
  );
}
