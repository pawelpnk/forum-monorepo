type Props = {
  label: string;
  value: string;
};

const fieldCardClass =
  'rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950';

const labelClass =
  'text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-500';

const valueClass = 'mt-1 text-zinc-900 dark:text-zinc-100';

export function ProfileField({ label, value }: Props) {
  return (
    <div className={fieldCardClass}>
      <div className={labelClass}>{label}</div>
      <div className={valueClass}>{value}</div>
    </div>
  );
}
