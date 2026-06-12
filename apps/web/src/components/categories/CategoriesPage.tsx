import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { useAuth } from '../../ui/auth/useAuth';
import { useCreateCategory } from '../../hooks/queries/categories/useCreateCategory';
import { useUpdateCategory } from '../../hooks/queries/categories/useUpdateCategory';
import { useDeleteCategory } from '../../hooks/queries/categories/useDeleteCategory';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { Input } from '../../ui/primitives/input/Input';

const pageClass = 'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'mt-8 grid gap-4 sm:grid-cols-2';

const emptyWrapperClass = 'mt-8';

const cardClass =
  'group p-5 transition hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900';

const linkClass = `block text-base font-medium text-zinc-900 transition group-hover:text-black 
  dark:text-zinc-100 dark:group-hover:text-white`;

const metaClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const formClass = 'mt-6 flex flex-col gap-3 sm:flex-row';

const cardHeaderClass = 'flex items-start justify-between gap-4';

const categoryLinkClass = 'min-w-0 flex-1';

const controlsClass = 'flex shrink-0 items-center gap-2';

const editFormClass = 'space-y-3';

const editControlsClass = 'flex items-center gap-2';

const errorWrapperClass = 'mt-6';

export function CategoriesPage() {
  const { user, status } = useAuth();
  const { data, isLoading, error } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(
    null,
  );
  const [editingCategoryName, setEditingCategoryName] = useState('');

  const isAdmin = status === 'authenticated' && user?.role === 'admin';
  const mutationError =
    createCategory.error ?? updateCategory.error ?? deleteCategory.error;

  function submitCreateCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createCategory.mutate(newCategoryName, {
      onSuccess: () => {
        setNewCategoryName('');
      },
    });
  }

  function startEditingCategory(categoryId: number, name: string) {
    setEditingCategoryId(categoryId);
    setEditingCategoryName(name);
    updateCategory.reset();
  }

  function cancelEditingCategory() {
    setEditingCategoryId(null);
    setEditingCategoryName('');
    updateCategory.reset();
  }

  function submitUpdateCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editingCategoryId === null) return;

    updateCategory.mutate(
      { categoryId: editingCategoryId, name: editingCategoryName },
      {
        onSuccess: () => {
          setEditingCategoryId(null);
          setEditingCategoryName('');
        },
      },
    );
  }

  function confirmDeleteCategory(categoryId: number) {
    if (!window.confirm('Delete this category?')) return;

    deleteCategory.mutate(categoryId);
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Categories</h1>
        <p className={subtitleClass}>Loading categories...</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>Categories</h1>
        <p className={subtitleClass}>
          Browse discussion areas and pick a topic to explore.
        </p>
      </div>

      {isAdmin && (
        <form className={formClass} onSubmit={submitCreateCategory}>
          <Input
            value={newCategoryName}
            onChange={(event) => setNewCategoryName(event.target.value)}
            placeholder="New category name"
            disabled={createCategory.isPending}
          />
          <Button
            type="submit"
            disabled={
              createCategory.isPending || newCategoryName.trim().length === 0
            }
          >
            {createCategory.isPending ? 'Creating...' : 'Create category'}
          </Button>
        </form>
      )}

      {mutationError && (
        <div className={errorWrapperClass}>
          <ErrorState error={mutationError} />
        </div>
      )}

      {!data?.length ? (
        <div className={emptyWrapperClass}>
          <EmptyState title="No categories yet." />
        </div>
      ) : (
        <ul className={listClass}>
          {data.map((category) => (
            <li key={category.id}>
              <Card className={cardClass}>
                {editingCategoryId === category.id ? (
                  <form
                    className={editFormClass}
                    onSubmit={submitUpdateCategory}
                  >
                    <Input
                      value={editingCategoryName}
                      onChange={(event) =>
                        setEditingCategoryName(event.target.value)
                      }
                      disabled={updateCategory.isPending}
                    />
                    <div className={editControlsClass}>
                      <Button
                        type="submit"
                        size="sm"
                        disabled={
                          updateCategory.isPending ||
                          editingCategoryName.trim().length === 0
                        }
                      >
                        {updateCategory.isPending ? 'Saving...' : 'Save'}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={cancelEditingCategory}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className={cardHeaderClass}>
                    <Link
                      to="/categories/$categoryId/topics"
                      params={{ categoryId: String(category.id) }}
                      className={categoryLinkClass}
                    >
                      <span className={linkClass}>{category.name}</span>
                      <p className={metaClass}>Open topics in this category</p>
                    </Link>

                    {isAdmin && (
                      <div className={controlsClass}>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            startEditingCategory(category.id, category.name)
                          }
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => confirmDeleteCategory(category.id)}
                          disabled={deleteCategory.isPending}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
