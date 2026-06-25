import { joinClasses } from '../../helpers/joinClasses';

type ActivePanel = 'upload' | 'list';

type FilePackageTabsProps = {
  activePanel: ActivePanel;
  onChange: (panel: ActivePanel) => void;
};

const tabsClass =
  'inline-flex rounded-lg border border-zinc-300 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-950';
const tabClass =
  'rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100';
const activeTabClass =
  'bg-zinc-950 text-zinc-100 hover:text-zinc-100 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:text-zinc-950';

export function FilePackageTabs({
  activePanel,
  onChange,
}: FilePackageTabsProps) {
  return (
    <div className={tabsClass} aria-label="File package sections">
      <button
        type="button"
        className={joinClasses(
          tabClass,
          activePanel === 'upload' ? activeTabClass : '',
        )}
        aria-pressed={activePanel === 'upload'}
        onClick={() => onChange('upload')}
      >
        Upload new package
      </button>
      <button
        type="button"
        className={joinClasses(
          tabClass,
          activePanel === 'list' ? activeTabClass : '',
        )}
        aria-pressed={activePanel === 'list'}
        onClick={() => onChange('list')}
      >
        My packages list
      </button>
    </div>
  );
}
