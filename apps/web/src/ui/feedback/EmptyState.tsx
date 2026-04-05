type Props = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

const containerClass =
  `flex flex-col items-center justify-center rounded-2xl border border-zinc-200 
  bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70`;

const titleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';

const descriptionClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const actionClass = 'mt-6';

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className={containerClass}>
      <h2 className={titleClass}>{title}</h2>

      {description && (
        <p className={descriptionClass}>{description}</p>
      )}

      {action && <div className={actionClass}>{action}</div>}
    </div>
  );
}
