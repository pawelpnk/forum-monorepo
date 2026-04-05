import { Link } from '@tanstack/react-router';

type Crumb = {
  label: string;
  to?: string;
  params?: Record<string, string>;
  search?: Record<string, unknown>;
};

const containerClass =
  'flex flex-wrap items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400';

const itemClass = 'flex items-center gap-1';

const linkClass =
  'transition hover:text-zinc-900 dark:hover:text-zinc-100';

const activeClass =
  'text-zinc-900 dark:text-zinc-100';

const separatorClass =
  'px-1 text-zinc-400 dark:text-zinc-600';

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className={containerClass}>
      {items.map((crumb, i) => {
        const isLast = i === items.length - 1;

        return (
          <span key={i} className={itemClass}>
            {crumb.to && !isLast ? (
              <Link
                to={crumb.to}
                params={crumb.params}
                search={crumb.search}
                className={linkClass}
              >
                {crumb.label}
              </Link>
            ) : (
              <span className={activeClass}>{crumb.label}</span>
            )}

            {!isLast && <span className={separatorClass}>/</span>}
          </span>
        );
      })}
    </nav>
  );
}
