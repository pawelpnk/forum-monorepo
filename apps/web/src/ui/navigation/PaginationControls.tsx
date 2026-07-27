import type { PaginationMeta } from '@forum/shared';
import { Button } from '../primitives/button/Button';
import {
  wrapperClass,
  summaryClass,
  actionsClass,
} from '../../styles/ui/navigation/PaginationControls';

type Props = {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
};

const PAGINATION_LABEL = 'Pagination';
const PAGE_LABEL = 'Page';
const OF_LABEL = 'of';
const PREVIOUS_LABEL = 'Previous';
const NEXT_LABEL = 'Next';

export function PaginationControls({ pagination, onPageChange }: Props) {
  const totalPages = Math.max(pagination.total_pages, 1);
  const paginationSummary = `${PAGE_LABEL} ${pagination.page} ${OF_LABEL} ${totalPages}`;

  function goToPreviousPage() {
    onPageChange(pagination.page - 1);
  }

  function goToNextPage() {
    onPageChange(pagination.page + 1);
  }

  return (
    <nav className={wrapperClass} aria-label={PAGINATION_LABEL}>
      <span className={summaryClass}>{paginationSummary}</span>
      <div className={actionsClass}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!pagination.has_prev_page}
          onClick={goToPreviousPage}
        >
          {PREVIOUS_LABEL}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!pagination.has_next_page}
          onClick={goToNextPage}
        >
          {NEXT_LABEL}
        </Button>
      </div>
    </nav>
  );
}
