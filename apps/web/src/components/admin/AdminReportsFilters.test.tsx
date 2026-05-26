import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { AdminReportStatusFilter } from '../../utils/admin/reportFilters';
import { AdminReportsFilters } from './AdminReportsFilters';

describe('AdminReportsFilters', () => {
  it('renders three filters', () => {
    render(<AdminReportsFilters filter="pending" onFilterChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Pending' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reviewed' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
  });

  it('uses primary styling for the active filter', () => {
    render(<AdminReportsFilters filter="pending" onFilterChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Pending' })).toHaveClass(
      'bg-zinc-950',
    );
  });

  it('calls onFilterChange when a filter is clicked', async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn<(filter: AdminReportStatusFilter) => void>();

    render(
      <AdminReportsFilters filter="pending" onFilterChange={onFilterChange} />,
    );

    await user.click(screen.getByRole('button', { name: 'Reviewed' }));

    expect(onFilterChange).toHaveBeenCalledWith('reviewed');
  });
});
