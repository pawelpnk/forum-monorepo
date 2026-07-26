import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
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
  const { isAdmin } = useAuthAccess();
  const { data, isLoading, error } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(
    null,
  );
  const [editingCategoryName, setEditingCategoryName] = useState('');

  const mutationError =
    createCategory.error ?? updateCategory.error ?? deleteCategory.error;
  const createCategoryDisabled =
    createCategory.isPending || newCategoryName.trim().length === 0;
  const updateCategoryDisabled =
    updateCategory.isPending || editingCategoryName.trim().length === 0;
  const createCategoryButtonLabel = createCategory.isPending
    ? 'Creating...'
    : 'Create category';
  const updateCategoryButtonLabel = updateCategory.isPending
    ? 'Saving...'
    : 'Save';
  const categories = data ?? [];
  const hasCategories = categories.length > 0;

  function changeNewCategoryName(event: ChangeEvent<HTMLInputElement>) {
    setNewCategoryName(event.target.value);
  }

  function changeEditingCategoryName(event: ChangeEvent<HTMLInputElement>) {
    setEditingCategoryName(event.target.value);
  }

  function submitCreateCategory(event: FormEvent<HTMLFormElement>) {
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

  function submitUpdateCategory(event: FormEvent<HTMLFormElement>) {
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
            onChange={changeNewCategoryName}
            placeholder="New category name"
            disabled={createCategory.isPending}
          />
          <Button type="submit" disabled={createCategoryDisabled}>
            {createCategoryButtonLabel}
          </Button>
        </form>
      )}

      {mutationError && (
        <div className={errorWrapperClass}>
          <ErrorState error={mutationError} />
        </div>
      )}

      {!hasCategories && (
        <div className={emptyWrapperClass}>
          <EmptyState title="No categories yet." />
        </div>
      )}

      {hasCategories && (
        <ul className={listClass}>
          {categories.map((category) => {
            const isEditing = editingCategoryId === category.id;

            function startEditingCurrentCategory() {
              startEditingCategory(category.id, category.name);
            }

            function deleteCurrentCategory() {
              confirmDeleteCategory(category.id);
            }

            return (
              <li key={category.id}>
                <Card className={cardClass}>
                  {isEditing && (
                    <form
                      className={editFormClass}
                      onSubmit={submitUpdateCategory}
                    >
                      <Input
                        value={editingCategoryName}
                        onChange={changeEditingCategoryName}
                        disabled={updateCategory.isPending}
                      />
                      <div className={editControlsClass}>
                        <Button
                          type="submit"
                          size="sm"
                          disabled={updateCategoryDisabled}
                        >
                          {updateCategoryButtonLabel}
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
                  )}

                  {!isEditing && (
                    <div className={cardHeaderClass}>
                      <Link
                        to="/categories/$categoryId/topics"
                        params={{ categoryId: String(category.id) }}
                        className={categoryLinkClass}
                      >
                        <span className={linkClass}>{category.name}</span>
                        <p className={metaClass}>
                          Open topics in this category
                        </p>
                      </Link>

                      {isAdmin && (
                        <div className={controlsClass}>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={startEditingCurrentCategory}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={deleteCurrentCategory}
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
            );
          })}
        </ul>
      )}
    </div>
  );
}
