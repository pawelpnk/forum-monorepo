import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RestrictionModal } from './RestrictionModal';
import {
  clearRestrictionNotice,
  getRestrictionNoticeSnapshot,
  setRestrictionNotice,
} from './restrictionNoticeStore';
import { useAuth } from '../auth/useAuth';
import { userRestriction } from '../../hooks/queries/admin/adminHookTestFixtures';

vi.mock('../auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

type UseAuthReturn = ReturnType<typeof useAuth>;

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'guest',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

describe('RestrictionModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearRestrictionNotice();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('renders login ban dialog from restrictionNoticeStore', () => {
    setRestrictionNotice({
      kind: 'login_ban',
      reason: 'Severe abuse',
      expires_at: null,
      permanent: true,
      blocked_areas: [],
    });

    render(<RestrictionModal />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Account banned')).toBeInTheDocument();
    expect(screen.getByText('Severe abuse')).toBeInTheDocument();
  });

  it('close login notice clears restriction notice', async () => {
    const user = userEvent.setup();

    setRestrictionNotice({
      kind: 'login_ban',
      reason: 'Severe abuse',
      expires_at: null,
      permanent: true,
      blocked_areas: [],
    });

    render(<RestrictionModal />);

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(getRestrictionNoticeSnapshot()).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders posting restriction for authenticated user', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 7,
          email: 'member@example.com',
          username: 'member',
          role: 'member',
          restriction_status: {
            login_ban: null,
            posting_bans: [userRestriction],
            blocked_areas: ['forum', 'messaging'],
          },
        },
      }),
    );

    render(<RestrictionModal />);

    expect(screen.getByText('Posting restricted')).toBeInTheDocument();
    expect(screen.getByText('Forum, Messaging')).toBeInTheDocument();
    expect(screen.getByText('Spam')).toBeInTheDocument();
  });

  it('closing posting restriction dismisses that restriction', async () => {
    const user = userEvent.setup();

    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 7,
          email: 'member@example.com',
          username: 'member',
          role: 'member',
          restriction_status: {
            login_ban: null,
            posting_bans: [userRestriction],
            blocked_areas: ['forum', 'messaging'],
          },
        },
      }),
    );

    render(<RestrictionModal />);

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('returns null for unauthenticated user without login notice', () => {
    render(<RestrictionModal />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('returns null when no posting restriction exists', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 7,
          email: 'member@example.com',
          username: 'member',
          role: 'member',
          restriction_status: {
            login_ban: null,
            posting_bans: [],
            blocked_areas: [],
          },
        },
      }),
    );

    render(<RestrictionModal />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
