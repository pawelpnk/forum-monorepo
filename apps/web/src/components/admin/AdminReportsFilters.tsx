import { Button } from '../../ui/primitives/button/Button';
import {
  type AdminReportStatusFilter,
  adminReportStatusFilters,
} from '../../utils/admin/reportFilters';

type Props = {
  filter: AdminReportStatusFilter;
  onFilterChange: (filter: AdminReportStatusFilter) => void;
};

const filtersClass = 'flex flex-wrap items-center gap-2';

export function AdminReportsFilters({ filter, onFilterChange }: Props) {
  return (
    <div className={filtersClass}>
      {adminReportStatusFilters.map((item) => (
        <Button
          key={item.value}
          variant={filter === item.value ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => onFilterChange(item.value)}
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
}
