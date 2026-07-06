import type { LoungePost } from '@forum/shared';
import { Link } from '@tanstack/react-router';
import { Avatar } from '../../ui/media/Avatar';
import { joinClasses } from '../../helpers/joinClasses';
import {
  authorMetaClass,
  authorTextClass,
  authorRowClass,
  authorLinkClass,
  authorStatusClass,
  presenceDotClass,
  onlinePresenceDotClass,
  offlinePresenceDotClass,
  adminBadgeClass,
} from '../../styles/lounge/LoungeAuthor';

type LoungeAuthorUser = LoungePost['author'];

type Props = {
  author: LoungeAuthorUser;
};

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
