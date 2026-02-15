import { Link, useParams } from '@tanstack/react-router';
import { useTopics } from '../../hooks/queries/topics/useTopics';
import { ErrorState } from '../../ui/ErrorState';
import { EmptyState } from '../../ui/EmptyState';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { Breadcrumbs } from '../../ui/Breadcrumbs';

export function TopicsPage() {
  const { categoryId } = useParams({ from: '/categories/$categoryId/topics' });
  const categoryIdNum = Number(categoryId);
  const categoryIdOrNull = Number.isFinite(categoryIdNum)
    ? categoryIdNum
    : null;

  const { data, isLoading, error } = useTopics(categoryIdOrNull);

  const { data: categories } = useCategories();
  const categoryName =
    categories?.find((category) => category.id === categoryIdNum)?.name ??
    `Category #${categoryIdNum}`;

  if (!categoryIdOrNull) {
    return <div>Invalid category id</div>;
  }

  if (isLoading) return <div>Loading topics...</div>;

  if (error) return <ErrorState error={error} />;

  if (!data?.length) return <EmptyState title="No topics yet." />;

  return (
    <div style={{ padding: 16 }}>
      <Breadcrumbs
        items={[
          { label: 'Categories', to: '/categories' },
          { label: categoryName },
          { label: 'Topics' },
        ]}
      />
      <h1>Topics</h1>
      <ul>
        {data.map((topic) => (
          <li key={topic.id}>
            <Link
              to="/topics/$topicId/posts"
              params={{ topicId: String(topic.id) }}
            >
              {topic.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
