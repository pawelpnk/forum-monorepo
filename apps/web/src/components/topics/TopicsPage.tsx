import { Link, useParams } from '@tanstack/react-router';
import { useTopics } from '../../hooks/queries/topics/useTopics';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { Breadcrumbs } from '../../ui/navigation/Breadcrumbs';
import { Card } from '../../ui/primitives/card/Card';

const pageClass = 'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass =
  'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'mt-8 grid gap-4';

const cardClass =
  'group p-5 transition hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900';

const linkClass =
  `block text-base font-medium text-zinc-900 transition group-hover:text-black 
  dark:text-zinc-100 dark:group-hover:text-white`;

const metaClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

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
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Topics</h1>
        <p className={subtitleClass}>Invalid category id.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Topics</h1>
        <p className={subtitleClass}>Loading topics...</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  if (!data?.length) return <EmptyState title="No topics yet." />;

  return (
    <div className={pageClass}>
      <div className="mb-6">
        <Breadcrumbs
          items={[
            { label: 'Categories', to: '/categories' },
            { label: categoryName },
            { label: 'Topics' },
          ]}
        />
      </div>

      <div>
        <h1 className={titleClass}>Topics</h1>
        <p className={subtitleClass}>
          Browse discussions inside {categoryName}.
        </p>
      </div>

      <ul className={listClass}>
        {data.map((topic) => (
          <li key={topic.id}>
            <Card className={cardClass}>
              <Link
                to="/topics/$topicId/posts"
                params={{ topicId: String(topic.id) }}
                className="block"
              >
                <span className={linkClass}>{topic.title}</span>
                <p className={metaClass}>Open posts in this topic</p>
              </Link>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
