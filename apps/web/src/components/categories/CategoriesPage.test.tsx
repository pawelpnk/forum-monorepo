import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CategoriesPage } from './CategoriesPage';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

vi.mock('../../hooks/queries/categories/useCategories', () => ({
  useCategories: vi.fn(),
}));

vi.mock('../../ui/ErrorState', () => ({
  ErrorState: ({ error }: { error: { error?: { message?: string } } }) => (
    <div>{error.error?.message ?? 'Error'}</div>
  ),
}));

vi.mock('../../ui/EmptyState', () => ({
  EmptyState: ({ title }: { title: string }) => <div>{title}</div>,
}));

import { useCategories } from '../../hooks/queries/categories/useCategories';
import type { ApiError } from '@forum/shared';

type UseCategoriesReturn = ReturnType<typeof useCategories>;

function createUseCategoriesMock(
  overrides: Partial<UseCategoriesReturn> = {},
): UseCategoriesReturn {
  return {
    data: undefined,
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: false,
    status: 'pending',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UseCategoriesReturn;
}

describe('CategoriesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state', () => {
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        isLoading: true,
      }),
    );

    render(<CategoriesPage />);

    expect(
      screen.getByRole('heading', { name: 'Categories' }),
    ).toBeInTheDocument();

    expect(screen.getByText('Loading categories...')).toBeInTheDocument();
  });

  it('renders error state', () => {
    const error: ApiError = {
      error: {
        code: 'unknown_error',
        message: 'Something went wrong',
        details: {},
      },
    };

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        error,
        isError: true,
        status: 'error',
      }),
    );

    render(<CategoriesPage />);

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
  });

  it('renders empty state when there are no categories', () => {
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<CategoriesPage />);

    expect(screen.getByText('No categories yet.')).toBeInTheDocument();
  });

  it('renders categories list', () => {
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [
          { id: 1, name: 'General' },
          { id: 2, name: 'Tech' },
        ],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<CategoriesPage />);

    expect(
      screen.getByRole('heading', { name: 'Categories' }),
    ).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getByText('Tech')).toBeInTheDocument();
  });
});
