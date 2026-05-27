import type { LoungePost } from '@forum/shared';
import { Link } from '@tanstack/react-router';
import { Avatar } from '../../ui/media/Avatar';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';

type LoungeAuthorUser = LoungePost['author'];

type Props = {
  author: LoungeAuthorUser;
};

const authorMetaClass =
  'flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400';

const authorLinkClass =
  'font-medium text-zinc-900 transition hover:text-black dark:text-zinc-100 dark:hover:text-white';

const adminBadgeClass =
  'rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200';

export function LoungeAuthor({ author }: Props) {
  return (
    <div className={authorMetaClass}>
      <Avatar user={author} size="sm" />
      <UserPresenceDot online={author.online ?? false} />
      <Link
        to="/users/$username"
        params={{ username: author.username }}
        className={authorLinkClass}
      >
        {author.username}
      </Link>
      {author.role === 'admin' && (
        <span className={adminBadgeClass}>Admin</span>
      )}
    </div>
  );
}
