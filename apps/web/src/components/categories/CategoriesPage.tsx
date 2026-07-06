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
import {
  pageClass,
  titleClass,
  subtitleClass,
  listClass,
  emptyWrapperClass,
  cardClass,
  linkClass,
  metaClass,
  formClass,
  cardHeaderClass,
  categoryLinkClass,
  controlsClass,
  editFormClass,
  editControlsClass,
  errorWrapperClass,
} from '../../styles/categories/CategoriesPage';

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
