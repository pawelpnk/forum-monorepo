import { useState } from 'react';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { FilePackageList } from './FilePackageList';
import { FilePackageTabs } from './FilePackageTabs';
import { FilePackageUploadPanel } from './FilePackageUploadPanel';
import {
  pageClass,
  headerClass,
  titleClass,
  subtitleClass,
  noticeClass,
} from '../../styles/filePackages/FilePackagesPage';

type ActivePanel = 'upload' | 'list';

const FILES_TITLE = 'Files';
const FILES_SUBTITLE =
  'Create password-protected ZIP packages and manage your downloads.';
const PACKAGE_CREATED_NOTICE =
  'Your ZIP is being prepared. The password will be sent to your demo mailbox.';

export function FilePackagesPage() {
  return (
    <AuthenticatedOnly>
      <FilePackagesPageContent />
    </AuthenticatedOnly>
  );
}

function FilePackagesPageContent() {
  const [activePanel, setActivePanel] = useState<ActivePanel>('upload');
  const [notice, setNotice] = useState<string | null>(null);

  const isActivePanelUpload = activePanel === 'upload';

  function clearNotice() {
    setNotice(null);
  }

  function showCreatedNotice() {
    setNotice(PACKAGE_CREATED_NOTICE);
    setActivePanel('list');
  }

  return (
    <section className={pageClass}>
      <div className={headerClass}>
        <h1 className={titleClass}>{FILES_TITLE}</h1>
        <p className={subtitleClass}>{FILES_SUBTITLE}</p>
      </div>

      <FilePackageTabs activePanel={activePanel} onChange={setActivePanel} />

      {notice && <p className={noticeClass}>{notice}</p>}

      {isActivePanelUpload ? (
        <FilePackageUploadPanel
          onCreateStart={clearNotice}
          onCreated={showCreatedNotice}
        />
      ) : (
        <FilePackageList />
      )}
    </section>
  );
}
