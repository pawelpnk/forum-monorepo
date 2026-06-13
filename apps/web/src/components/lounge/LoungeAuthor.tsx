import type { LoungePost } from '@forum/shared';
import { Link } from '@tanstack/react-router';
import { Avatar } from '../../ui/media/Avatar';
import { joinClasses } from '../../helpers/joinClasses';

type LoungeAuthorUser = LoungePost['author'];

type Props = {
  author: LoungeAuthorUser;
};

const authorMetaClass = 'flex min-w-0 max-w-full items-center gap-3';

const authorTextClass = 'min-w-0 flex-1';

const authorRowClass = 'flex min-w-0 max-w-full items-center gap-2';

const authorLinkClass =
  'block min-w-0 truncate font-medium text-zinc-900 transition hover:text-black dark:text-zinc-100 dark:hover:text-white';

const authorStatusClass =
  'mt-0.5 flex items-center gap-1 text-[11px] leading-none text-zinc-500 dark:text-zinc-500';

const presenceDotClass = 'h-1.5 w-1.5 shrink-0 rounded-full';
const onlinePresenceDotClass = 'bg-emerald-500/80';
const offlinePresenceDotClass = 'bg-zinc-400/80 dark:bg-zinc-600/80';

const adminBadgeClass =
  'shrink-0 rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200';

export function LoungeAuthor({ author }: Props) {
  const authorStatus = author.online ? 'Online' : 'Offline';

  return (
    <div className={authorMetaClass}>
      <Avatar user={author} size="sm" />

      <div className={authorTextClass}>
        <div className={authorRowClass}>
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

        <div className={authorStatusClass}>
          <span
            aria-hidden="true"
            className={joinClasses(
              presenceDotClass,
              author.online ? onlinePresenceDotClass : offlinePresenceDotClass,
            )}
          />
          <span aria-label={authorStatus}>{authorStatus}</span>
        </div>
      </div>
    </div>
  );
}
