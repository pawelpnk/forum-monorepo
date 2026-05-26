import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PaginationControls } from './PaginationControls';

const pagination = {
  page: 2,
  per_page: 20,
  total_pages: 4,
  total_count: 80,
  has_next_page: true,
  has_prev_page: true,
};

describe('PaginationControls', () => {
  it('renders current page and total pages', () => {
    render(
      <PaginationControls pagination={pagination} onPageChange={vi.fn()} />,
    );

    expect(screen.getByText('Page 2 of 4')).toBeInTheDocument();
  });

  it('disables previous on first page', () => {
    render(
      <PaginationControls
        pagination={{ ...pagination, page: 1, has_prev_page: false }}
        onPageChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
  });

  it('disables next on last page', () => {
    render(
      <PaginationControls
        pagination={{
          ...pagination,
          page: 4,
          has_next_page: false,
        }}
        onPageChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('calls page change with adjacent page', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <PaginationControls
        pagination={pagination}
        onPageChange={onPageChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onPageChange).toHaveBeenCalledWith(1);
    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});
