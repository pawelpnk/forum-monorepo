import { formatLastSeen } from '../../utils/users/formatLastSeen';

type Props = {
  online: boolean;
  lastSeenAt: string | null;
};

const textClass = 'text-sm text-zinc-600 dark:text-zinc-400';

export function UserPresenceText({ online, lastSeenAt }: Props) {
  return (
    <p className={textClass}>
      {online ? 'Online' : formatLastSeen(lastSeenAt)}
    </p>
  );
}
