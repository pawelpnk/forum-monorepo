import type { MouseEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import type { SearchResult } from '@forum/shared';
import {
  formatSearchResultDate,
  parseSearchResultUrl,
  readableSearchResultType,
} from '../../utils/search/search';
import { Card } from '../../ui/primitives/card/Card';
import {
  resultCardClass,
  typeLabelClass,
  resultLinkClass,
  excerptClass,
  metaClass,
} from '../../styles/search/SearchResultItem';

type Props = {
  result: SearchResult;
};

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
