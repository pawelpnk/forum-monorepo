import { Link } from '@tanstack/react-router';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { ErrorState } from '../errors/ErrorState';
import { EmptyState } from '../empties/EmptyState';

export function CategoriesPage() {
  const { data, isLoading, error } = useCategories();

  if (isLoading) return <div>Loading...</div>;

  if (error) return <ErrorState error={error} />;

  if (!data?.length) return <EmptyState title="No categories yet." />;

  return (
    <div>
      <h1>Categories</h1>
      <ul>
        {data?.map((category) => (
          <li key={category.id}>
            <Link
              to="/categories/$categoryId/topics"
              params={{ categoryId: String(category.id) }}
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
