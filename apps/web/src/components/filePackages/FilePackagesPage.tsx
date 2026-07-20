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
    setNotice(
      'Your ZIP is being prepared. The password will be sent to your demo mailbox.',
    );
    setActivePanel('list');
  }

  return (
    <section className={pageClass}>
      <div className={headerClass}>
        <h1 className={titleClass}>Files</h1>
        <p className={subtitleClass}>
          Create password-protected ZIP packages and manage your downloads.
        </p>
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
