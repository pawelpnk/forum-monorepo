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

const CATEGORIES_TITLE = 'Categories';
const LOADING_CATEGORIES_LABEL = 'Loading categories...';
const CATEGORIES_SUBTITLE =
  'Browse discussion areas and pick a topic to explore.';
const NEW_CATEGORY_NAME_PLACEHOLDER = 'New category name';
const DELETE_CATEGORY_CONFIRM_MESSAGE = 'Delete this category?';
const CREATING_CATEGORY_LABEL = 'Creating...';
const CREATE_CATEGORY_LABEL = 'Create category';
const SAVING_CATEGORY_LABEL = 'Saving...';
const SAVE_CATEGORY_LABEL = 'Save';
const NO_CATEGORIES_TITLE = 'No categories yet.';
const OPEN_TOPICS_META_LABEL = 'Open topics in this category';
const CANCEL_LABEL = 'Cancel';
const EDIT_LABEL = 'Edit';
const DELETE_LABEL = 'Delete';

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
    ? CREATING_CATEGORY_LABEL
    : CREATE_CATEGORY_LABEL;
  const updateCategoryButtonLabel = updateCategory.isPending
    ? SAVING_CATEGORY_LABEL
    : SAVE_CATEGORY_LABEL;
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
    if (!window.confirm(DELETE_CATEGORY_CONFIRM_MESSAGE)) return;

    deleteCategory.mutate(categoryId);
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>{CATEGORIES_TITLE}</h1>
        <p className={subtitleClass}>{LOADING_CATEGORIES_LABEL}</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>{CATEGORIES_TITLE}</h1>
        <p className={subtitleClass}>{CATEGORIES_SUBTITLE}</p>
      </div>

      {isAdmin && (
        <form className={formClass} onSubmit={submitCreateCategory}>
          <Input
            value={newCategoryName}
            onChange={changeNewCategoryName}
            placeholder={NEW_CATEGORY_NAME_PLACEHOLDER}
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
          <EmptyState title={NO_CATEGORIES_TITLE} />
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
                          {CANCEL_LABEL}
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
                        <p className={metaClass}>{OPEN_TOPICS_META_LABEL}</p>
                      </Link>

                      {isAdmin && (
                        <div className={controlsClass}>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={startEditingCurrentCategory}
                          >
                            {EDIT_LABEL}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={deleteCurrentCategory}
                            disabled={deleteCategory.isPending}
                          >
                            {DELETE_LABEL}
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
