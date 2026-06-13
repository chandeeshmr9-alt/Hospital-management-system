import { Receipt, DownloadSimple, CheckCircle } from '@phosphor-icons/react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAppointments } from '@/hooks/useEntities';
import { downloadCsv } from '@/lib/utils';
import type { Appointment } from '@/types';

export function Billing() {
  const { data, isLoading } = useAppointments({ limit: 100 });
  
  // Filter for completed appointments
  const billedAppointments = data?.data.filter(a => a.status === 'Completed') ?? [];

  const columns: Column<Appointment>[] = [
    { key: 'appointment_id', header: 'Invoice #', render: (a) => `INV-${a.appointment_id}` },
    { key: 'appointment_date', header: 'Date', sortable: true },
    { key: 'patient_name', header: 'Patient', render: (a) => <span className="font-medium text-ink">{a.patient_name}</span> },
    { 
      key: 'total_fee', 
      header: 'Amount', 
      align: 'right',
      render: (a) => <span className="font-mono font-bold text-ink">${a.total_fee?.toFixed(2) || '0.00'}</span> 
    },
    { 
      key: 'status', 
      header: 'Status', 
      render: () => <Badge tone="sky">Paid</Badge> 
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: () => (
        <Button variant="ghost" size="sm" icon={<DownloadSimple size={14} />}>
          PDF
        </Button>
      )
    }
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Financial"
        title="Billing & Invoices"
        description="View and export patient billing records for completed visits."
        actions={
          <Button 
            variant="secondary" 
            icon={<DownloadSimple size={16} weight="bold" />} 
            onClick={() => downloadCsv('billing_report.csv', billedAppointments)}
          >
            Export Report
          </Button>
        }
      />

      <DataTable
        columns={columns}
        rows={billedAppointments}
        loading={isLoading}
        rowKey={(a) => a.appointment_id}
        empty={<EmptyState icon={<Receipt size={28} />} title="No invoices found" message="Completed appointments with consultation fees will appear here." />}
      />
    </div>
  );
}
