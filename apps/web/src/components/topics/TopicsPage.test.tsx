import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TopicsPage } from './TopicsPage';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  useParams: vi.fn(),
}));

vi.mock('../../hooks/queries/topics/useTopics', () => ({
  useTopics: vi.fn(),
}));

vi.mock('../../hooks/queries/categories/useCategories', () => ({
  useCategories: vi.fn(),
}));

vi.mock('../../ui/ErrorState', () => ({
  ErrorState: ({ error }: { error: { message?: string } }) => (
    <div>{error.message ?? 'Error'}</div>
  ),
}));

vi.mock('../../ui/EmptyState', () => ({
  EmptyState: ({ title }: { title: string }) => <div>{title}</div>,
}));

vi.mock('../../ui/Breadcrumbs', () => ({
  Breadcrumbs: ({ items }: { items: Array<{ label: string }> }) => (
    <nav>
      {items.map((item) => (
        <span key={item.label}>{item.label}</span>
      ))}
    </nav>
  ),
}));

import { useParams } from '@tanstack/react-router';
import { useTopics } from '../../hooks/queries/topics/useTopics';
import { useCategories } from '../../hooks/queries/categories/useCategories';

type UseTopicsReturn = ReturnType<typeof useTopics>;
type UseCategoriesReturn = ReturnType<typeof useCategories>;

function createUseTopicsMock(
  overrides: Partial<UseTopicsReturn> = {},
): UseTopicsReturn {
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
  } as UseTopicsReturn;
}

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

describe('TopicsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders invalid category id message when route param is not a number', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: 'abc' } as never);

    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: undefined,
        isLoading: false,
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByText('Invalid category id.')).toBeInTheDocument();
  });

  it('renders empty state when category has no topics', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);

    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: [],
        isLoading: false,
        isSuccess: true,
        status: 'success',
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByText('No topics yet.')).toBeInTheDocument();
  });

  it('renders topics and breadcrumbs', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);

    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: [
          { id: 1, category_id: 3, title: 'Welcome' },
          { id: 2, category_id: 3, title: 'Announcements' },
        ],
        isLoading: false,
        isSuccess: true,
        status: 'success',
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByRole('heading', { name: 'Topics' })).toBeInTheDocument();
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    expect(screen.getByText('Announcements')).toBeInTheDocument();

    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getAllByText('Topics').length).toBeGreaterThan(0);
  });
});
