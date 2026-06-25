import type { DemoEmail } from '@forum/shared';

type GetSelectedDemoEmailArgs = {
  selectedEmailId: number | null;
  selectedEmail?: DemoEmail;
  emails?: DemoEmail[];
};

export function getSelectedDemoEmail({
  selectedEmailId,
  selectedEmail,
  emails,
}: GetSelectedDemoEmailArgs) {
  if (selectedEmailId === null) return null;

  return (
    selectedEmail ??
    emails?.find((email) => email.id === selectedEmailId) ??
    null
  );
}
