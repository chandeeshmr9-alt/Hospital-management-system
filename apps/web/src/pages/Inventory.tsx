import { Package, Plus } from '@phosphor-icons/react';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/Button';
import { useInventory } from '@/hooks/useEntities';
import type { InventoryItem } from '@/types';

export function Inventory() {
  const { data, isLoading } = useInventory({ limit: 100 });

  const columns: Column<InventoryItem>[] = [
    { key: 'name', header: 'Item Name', render: (i) => <span className="font-medium text-ink">{i.name}</span> },
    { key: 'category', header: 'Category' },
    { key: 'stock_quantity', header: 'Stock', align: 'right', render: (i) => (
      <span className={i.stock_quantity < 100 ? 'font-bold text-status-error' : ''}>
        {i.stock_quantity}
      </span>
    )},
    { key: 'unit_price', header: 'Price', align: 'right', render: (i) => `$${i.unit_price.toFixed(2)}` },
    { key: 'expiry_date', header: 'Expiry', render: (i) => i.expiry_date || 'N/A' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Pharmacy"
        title="Inventory Management"
        description="Track medicine stock levels, categories, and expiration dates."
        actions={<Button icon={<Plus size={16} weight="bold" />}>Add Item</Button>}
      />

      <DataTable
        columns={columns}
        rows={data?.data ?? []}
        loading={isLoading}
        rowKey={(i) => i.item_id}
        empty={<EmptyState icon={<Package size={28} />} title="Inventory empty" message="Start adding items to your pharmacy stock." />}
      />
    </div>
  );
}
