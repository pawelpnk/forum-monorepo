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

const FILE_PACKAGE_SECTIONS_LABEL = 'File package sections';
const UPLOAD_PACKAGE_TAB_LABEL = 'Upload new package';
const PACKAGE_LIST_TAB_LABEL = 'My packages list';

export function FilePackageTabs({
  activePanel,
  onChange,
}: FilePackageTabsProps) {
  function selectUploadPanel() {
    onChange('upload');
  }

  function selectListPanel() {
    onChange('list');
  }

  return (
    <div className={tabsClass} aria-label={FILE_PACKAGE_SECTIONS_LABEL}>
      <button
        type="button"
        className={joinClasses(
          tabClass,
          activePanel === 'upload' ? activeTabClass : '',
        )}
        aria-pressed={activePanel === 'upload'}
        onClick={selectUploadPanel}
      >
        {UPLOAD_PACKAGE_TAB_LABEL}
      </button>
      <button
        type="button"
        className={joinClasses(
          tabClass,
          activePanel === 'list' ? activeTabClass : '',
        )}
        aria-pressed={activePanel === 'list'}
        onClick={selectListPanel}
      >
        {PACKAGE_LIST_TAB_LABEL}
      </button>
    </div>
  );
}
