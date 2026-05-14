import type { MouseEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import type { SearchResult } from '@forum/shared';
import {
  formatSearchResultDate,
  parseSearchResultUrl,
  readableSearchResultType,
} from '../../utils/search/search';
import { Card } from '../../ui/primitives/card/Card';

type Props = {
  result: SearchResult;
};

const resultCardClass =
  'p-5 transition hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900';

const typeLabelClass =
  'inline-flex rounded-full border border-zinc-300 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300';

const resultLinkClass =
  'mt-3 block text-base font-semibold text-zinc-950 transition hover:text-black dark:text-zinc-50 dark:hover:text-white';

const excerptClass = 'mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300';

const metaClass = 'mt-3 text-xs text-zinc-500 dark:text-zinc-500';

export function SearchResultItem({ result }: Props) {
  const navigate = useNavigate();
  const navigation = parseSearchResultUrl(result.url);

  function handleResultClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();

    if (!navigation) return;

    void navigate(navigation);
  }

  return (
    <li>
      <Card className={resultCardClass}>
        <span className={typeLabelClass}>
          {readableSearchResultType(result.type)}
        </span>

        <a
          href={result.url}
          className={resultLinkClass}
          onClick={handleResultClick}
        >
          {result.title}
        </a>

        {result.excerpt && <p className={excerptClass}>{result.excerpt}</p>}

        <div className={metaClass}>
          {formatSearchResultDate(result.created_at)}
        </div>
      </Card>
    </li>
  );
}
