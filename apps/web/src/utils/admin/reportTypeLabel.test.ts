import { describe, expect, it } from 'vitest';
import type { AdminContentReport, ReportableType } from '@forum/shared';
import { adminContentReport } from '../../hooks/queries/reports/reportHookTestFixtures';
import { reportTypeLabel } from './reportTypeLabel';

function reportWithType(type: ReportableType): AdminContentReport {
  return {
    ...adminContentReport,
    reportable: {
      ...adminContentReport.reportable,
      type,
    },
  };
}

describe('reportTypeLabel', () => {
  it('labels forum posts', () => {
    expect(reportTypeLabel(reportWithType('Post'))).toBe('Forum post');
  });

  it('labels lounge posts', () => {
    expect(reportTypeLabel(reportWithType('LoungePost'))).toBe('Lounge post');
  });

  it('labels lounge replies', () => {
    expect(reportTypeLabel(reportWithType('LoungeReply'))).toBe('Lounge reply');
  });
});
