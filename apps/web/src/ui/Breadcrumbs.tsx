import { Link } from '@tanstack/react-router';

type Crumb = {
  label: string;
  to?: string;
  params?: Record<string, string>;
  search?: Record<string, unknown>;
};

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <div style={{ marginBottom: 12, opacity: 0.85 }}>
      {items.map((crumb, i) => {
        const isLast = i === items.length - 1;

        if (crumb.to && !isLast) {
          return (
            <span key={i}>
              <Link to={crumb.to} params={crumb.params} search={crumb.search}>
                {crumb.label}
              </Link>
              {' / '}
            </span>
          );
        }

        return (
          <span key={i}>
            {crumb.label}
            {!isLast ? ' / ' : null}
          </span>
        );
      })}
    </div>
  );
}
