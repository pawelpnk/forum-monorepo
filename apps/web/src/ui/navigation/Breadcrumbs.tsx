import { Link } from '@tanstack/react-router';
import {
  containerClass,
  itemClass,
  linkClass,
  activeClass,
  separatorClass,
} from '../../styles/ui/navigation/Breadcrumbs';

type Crumb = {
  label: string;
  to?: string;
  params?: Record<string, string>;
  search?: Record<string, unknown>;
};

const BREADCRUMB_SEPARATOR = '/';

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

            {!isLast && (
              <span className={separatorClass}>{BREADCRUMB_SEPARATOR}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
