import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, User } from '@forum/shared';
import { CategoriesPage } from './CategoriesPage';
import { useAuth } from '../../ui/auth/useAuth';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { useCreateCategory } from '../../hooks/queries/categories/useCreateCategory';
import { useUpdateCategory } from '../../hooks/queries/categories/useUpdateCategory';
import { useDeleteCategory } from '../../hooks/queries/categories/useDeleteCategory';

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseCategoriesReturn = ReturnType<typeof useCategories>;
type UseCreateCategoryReturn = ReturnType<typeof useCreateCategory>;
type UseUpdateCategoryReturn = ReturnType<typeof useUpdateCategory>;
type UseDeleteCategoryReturn = ReturnType<typeof useDeleteCategory>;

const createCategoryMutateMock = vi.fn();
const updateCategoryMutateMock = vi.fn();
const deleteCategoryMutateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
    className,
  }: {
    children: ReactNode;
    params?: Record<string, string>;
    className?: string;
  }) => (
    <a href={`/categories/${params?.categoryId}/topics`} className={className}>
      {children}
    </a>
  ),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/categories/useCategories', () => ({
  useCategories: vi.fn(),
}));

vi.mock('../../hooks/queries/categories/useCreateCategory', () => ({
  useCreateCategory: vi.fn(),
}));

vi.mock('../../hooks/queries/categories/useUpdateCategory', () => ({
  useUpdateCategory: vi.fn(),
}));

vi.mock('../../hooks/queries/categories/useDeleteCategory', () => ({
  useDeleteCategory: vi.fn(),
}));

function createUser(role: User['role']): User {
  return {
    id: role === 'admin' ? 1 : 2,
    email: `${role}@example.com`,
    username: role,
    role,
  };
}

function createUseCategoriesMock(
  overrides: Partial<UseCategoriesReturn> = {},
): UseCategoriesReturn {
  return {
    data: [
      { id: 1, name: 'General' },
      { id: 2, name: 'Tech' },
    ],
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: true,
    status: 'success',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UseCategoriesReturn;
}

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'guest',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

function createCreateCategoryMock(
  overrides: Partial<UseCreateCategoryReturn> = {},
): UseCreateCategoryReturn {
  return {
    mutate: createCategoryMutateMock,
    error: null,
    isPending: false,
    reset: vi.fn(),
    ...overrides,
  } as UseCreateCategoryReturn;
}

function createUpdateCategoryMock(
  overrides: Partial<UseUpdateCategoryReturn> = {},
): UseUpdateCategoryReturn {
  return {
    mutate: updateCategoryMutateMock,
    error: null,
    isPending: false,
    reset: vi.fn(),
    ...overrides,
  } as UseUpdateCategoryReturn;
}

function createDeleteCategoryMock(
  overrides: Partial<UseDeleteCategoryReturn> = {},
): UseDeleteCategoryReturn {
  return {
    mutate: deleteCategoryMutateMock,
    error: null,
    isPending: false,
    reset: vi.fn(),
    ...overrides,
  } as UseDeleteCategoryReturn;
}

describe('CategoriesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useCategories).mockReturnValue(createUseCategoriesMock());
    vi.mocked(useCreateCategory).mockReturnValue(createCreateCategoryMock());
    vi.mocked(useUpdateCategory).mockReturnValue(createUpdateCategoryMock());
    vi.mocked(useDeleteCategory).mockReturnValue(createDeleteCategoryMock());
  });

  it('renders loading state', () => {
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: undefined,
        isLoading: true,
        isSuccess: false,
        status: 'pending',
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
        data: undefined,
        error,
        isError: true,
        isSuccess: false,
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
      createUseCategoriesMock({ data: [] }),
    );

    render(<CategoriesPage />);

    expect(screen.getByText('No categories yet.')).toBeInTheDocument();
  });

  it('renders categories list', () => {
    render(<CategoriesPage />);

    expect(
      screen.getByRole('heading', { name: 'Categories' }),
    ).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getByText('Tech')).toBeInTheDocument();
  });

  it('admin sees create edit and delete controls', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: createUser('admin'),
        status: 'authenticated',
      }),
    );

    render(<CategoriesPage />);

    expect(
      screen.getByPlaceholderText('New category name'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create category' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(2);
  });

  it('member does not see admin controls', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: createUser('member'),
        status: 'authenticated',
      }),
    );

    render(<CategoriesPage />);

    expect(
      screen.queryByPlaceholderText('New category name'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Edit' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Delete' }),
    ).not.toBeInTheDocument();
  });

  it('guest does not see admin controls', () => {
    render(<CategoriesPage />);

    expect(
      screen.queryByPlaceholderText('New category name'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Edit' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Delete' }),
    ).not.toBeInTheDocument();
  });

  it('create category mutation called', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: createUser('admin'),
        status: 'authenticated',
      }),
    );

    render(<CategoriesPage />);

    await user.type(screen.getByPlaceholderText('New category name'), 'News');
    await user.click(screen.getByRole('button', { name: 'Create category' }));

    expect(createCategoryMutateMock).toHaveBeenCalledWith(
      'News',
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('update category mutation called', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: createUser('admin'),
        status: 'authenticated',
      }),
    );

    render(<CategoriesPage />);

    await user.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
    const nameInput = screen.getByDisplayValue('General');

    await user.clear(nameInput);
    await user.type(nameInput, 'Announcements');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(updateCategoryMutateMock).toHaveBeenCalledWith(
      { categoryId: 1, name: 'Announcements' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('delete confirm true calls mutation', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: createUser('admin'),
        status: 'authenticated',
      }),
    );

    render(<CategoriesPage />);

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(deleteCategoryMutateMock).toHaveBeenCalledWith(1);
  });

  it('delete confirm false does not call mutation', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: createUser('admin'),
        status: 'authenticated',
      }),
    );

    render(<CategoriesPage />);

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(deleteCategoryMutateMock).not.toHaveBeenCalled();
  });

  it('mutation error renders ErrorState', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Validation failed',
        details: { name: ['Name cannot be blank'] },
      },
    };

    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: createUser('admin'),
        status: 'authenticated',
      }),
    );
    vi.mocked(useCreateCategory).mockReturnValue(
      createCreateCategoryMock({ error }),
    );

    render(<CategoriesPage />);

    expect(screen.getByText('Validation failed')).toBeInTheDocument();
  });
});
