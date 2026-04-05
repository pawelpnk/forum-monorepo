import { Link } from '@tanstack/react-router';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Card } from '../../ui/primitives/card/Card';

const pageClass =
  'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass =
  'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass =
  'mt-8 grid gap-4 sm:grid-cols-2';

const cardClass =
  'group p-5 transition hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900';

const linkClass =
  `block text-base font-medium text-zinc-900 transition group-hover:text-black 
  dark:text-zinc-100 dark:group-hover:text-white`;

const metaClass =
  'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

export function CategoriesPage() {
  const { data, isLoading, error } = useCategories();

  if (isLoading) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Categories</h1>
        <p className={subtitleClass}>Loading categories...</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  if (!data?.length) return <EmptyState title="No categories yet." />;

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>Categories</h1>
        <p className={subtitleClass}>
          Browse discussion areas and pick a topic to explore.
        </p>
      </div>

      <ul className={listClass}>
        {data.map((category) => (
          <li key={category.id}>
            <Card className={cardClass}>
              <Link
                to="/categories/$categoryId/topics"
                params={{ categoryId: String(category.id) }}
                className="block"
              >
                <span className={linkClass}>{category.name}</span>
                <p className={metaClass}>Open topics in this category</p>
              </Link>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
