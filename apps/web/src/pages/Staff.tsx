import { IdentificationCard, Plus } from '@phosphor-icons/react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useStaff } from '@/hooks/useEntities';
import type { Staff as StaffType } from '@/types';

export function Staff() {
  const { data, isLoading } = useStaff({ limit: 100 });

  const columns: Column<StaffType>[] = [
    { key: 'name', header: 'Staff Name', render: (s) => <span className="font-medium text-ink">{s.name}</span> },
    { key: 'role', header: 'Role', render: (s) => <Badge tone={s.role === 'Nurse' ? 'sky' : 'gold'}>{s.role}</Badge> },
    { key: 'department_name', header: 'Department', render: (s) => s.department_name || 'N/A' },
    { key: 'phone', header: 'Phone' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Human Resources"
        title="Staff Directory"
        description="Manage hospital staff, including nurses, technicians, and administrative personnel."
        actions={<Button icon={<Plus size={16} weight="bold" />}>Add Staff</Button>}
      />

      <DataTable
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        rowKey={(s) => s.staff_id}
        empty={<EmptyState icon={<IdentificationCard size={28} />} title="Directory empty" message="Add staff members to your hospital directory." />}
      />
    </div>
  );
}
