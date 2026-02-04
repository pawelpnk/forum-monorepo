import { useState } from 'react';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { TopicsPage } from '../topics/TopicsPage';

export function CategoriesPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const { data, isLoading, error } = useCategories();

  if (selectedCategoryId !== null) {
    return (
      <TopicsPage
        categoryId={selectedCategoryId}
        onBack={() => setSelectedCategoryId(null)}
      />
    );
  }

  if (isLoading) return <div>Loading...</div>;

  if (error) {
    return (
      <div>
        <h2>Something went wrong</h2>
        <pre>{JSON.stringify(error, null, 2)}</pre>
      </div>
    );
  }

  return (
    <div>
      <h1>Categories</h1>
      <ul>
        {data?.map((category) => (
          <li key={category.id}>
            <button
              type="button"
              onClick={() => setSelectedCategoryId(category.id)}
            >
              {category.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
