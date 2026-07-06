import { joinClasses } from '../../helpers/joinClasses';
import {
  tabsClass,
  tabClass,
  activeTabClass,
} from '../../styles/filePackages/FilePackageTabs';

type ActivePanel = 'upload' | 'list';

type FilePackageTabsProps = {
  activePanel: ActivePanel;
  onChange: (panel: ActivePanel) => void;
};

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
