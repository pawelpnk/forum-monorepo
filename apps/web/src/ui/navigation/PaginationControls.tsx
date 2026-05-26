import type { PaginationMeta } from '@forum/shared';
import { Button } from '../primitives/button/Button';

type Props = {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
};

const wrapperClass =
  'mt-8 flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950';

const summaryClass = 'text-sm text-zinc-600 dark:text-zinc-400';

const actionsClass = 'flex items-center gap-2';

export function PaginationControls({ pagination, onPageChange }: Props) {
  return (
    <nav className={wrapperClass} aria-label="Pagination">
      <span className={summaryClass}>
        Page {pagination.page} of {Math.max(pagination.total_pages, 1)}
      </span>
      <div className={actionsClass}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!pagination.has_prev_page}
          onClick={() => onPageChange(pagination.page - 1)}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!pagination.has_next_page}
          onClick={() => onPageChange(pagination.page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
