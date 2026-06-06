import type {
  DemoEmail,
  DemoEmailResponse,
  DemoEmailsResponse,
} from '@forum/shared';

export const demoEmail: DemoEmail = {
  id: 1,
  recipient_email: 'member@example.com',
  subject: 'Forum email delivery test',
  body_text: 'Application: Forum',
  body_html: '<p>Application: Forum</p>',
  kind: 'test_email',
  metadata: { source: 'spec' },
  read_at: null,
  created_at: '2026-06-06T12:30:45.000Z',
};

export const readDemoEmail: DemoEmail = {
  ...demoEmail,
  read_at: '2026-06-06T12:31:00.000Z',
};

export const demoEmailsResponse: DemoEmailsResponse = {
  demo_emails: [demoEmail],
};

export const demoEmailResponse: DemoEmailResponse = {
  demo_email: demoEmail,
};
