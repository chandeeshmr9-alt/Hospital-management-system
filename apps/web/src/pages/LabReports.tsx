import { Flask, Plus, FileText } from '@phosphor-icons/react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/Button';
import { useLabReports } from '@/hooks/useEntities';
import type { LabReport } from '@/types';

export function LabReports() {
  const { data, isLoading } = useLabReports({ limit: 100 });

  const columns: Column<LabReport>[] = [
    { key: 'test_date', header: 'Date', sortable: true },
    { key: 'patient_name', header: 'Patient', render: (l) => <span className="font-medium text-ink">{l.patient_name}</span> },
    { key: 'test_name', header: 'Test Name' },
    { key: 'doctor_name', header: 'Requested By' },
    { key: 'result', header: 'Result', render: (l) => <span className="text-ink-secondary truncate max-w-xs block">{l.result || 'Pending'}</span> },
    { 
      key: 'actions', 
      header: '', 
      align: 'right', 
      render: () => <Button variant="ghost" size="sm" icon={<FileText size={14} />}>View</Button> 
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Diagnostics"
        title="Lab Reports"
        description="View and record patient diagnostic tests and laboratory results."
        actions={<Button icon={<Plus size={16} weight="bold" />}>New Report</Button>}
      />

      <DataTable
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        rowKey={(l) => l.report_id}
        empty={<EmptyState icon={<Flask size={28} />} title="No reports found" message="Patient lab results will appear here." />}
      />
    </div>
  );
}
