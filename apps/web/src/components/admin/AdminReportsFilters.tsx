import { Button } from '../../ui/primitives/button/Button';
import {
  type AdminReportStatusFilter,
  adminReportStatusFilters,
} from '../../utils/admin/reportFilters';
import { filtersClass } from '../../styles/admin/AdminReportsFilters';

type Props = {
  filter: AdminReportStatusFilter;
  onFilterChange: (filter: AdminReportStatusFilter) => void;
};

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
