import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCreateUserRestriction } from '../../hooks/queries/admin/useCreateUserRestriction';
import { restrictionDurationOptions } from '../../utils/admin/restrictions';
import { AdminUserRestrictionForm } from './AdminUserRestrictionForm';

const createRestrictionMutateMock = vi.fn();

vi.mock('../../hooks/queries/admin/useCreateUserRestriction', () => ({
  useCreateUserRestriction: vi.fn(),
}));

type UseCreateRestrictionReturn = ReturnType<typeof useCreateUserRestriction>;

describe('AdminUserRestrictionForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCreateUserRestriction).mockReturnValue({
      mutate: createRestrictionMutateMock,
      isPending: false,
      error: null,
    } as UseCreateRestrictionReturn);
  });

  it('renders kind, duration, and reason fields', () => {
    render(<AdminUserRestrictionForm userId={7} />);

    expect(screen.getByLabelText('Kind')).toBeInTheDocument();
    expect(screen.getByLabelText('Duration')).toBeInTheDocument();
    expect(screen.getByLabelText('Reason')).toBeInTheDocument();
  });

  it('has all duration options', () => {
    render(<AdminUserRestrictionForm userId={7} />);

    restrictionDurationOptions.forEach((option) => {
      expect(
        screen.getByRole('option', { name: option.label }),
      ).toBeInTheDocument();
    });
  });

  it('shows posting area checkboxes without reactions', () => {
    render(<AdminUserRestrictionForm userId={7} />);

    expect(screen.getByLabelText('Forum')).toBeInTheDocument();
    expect(screen.getByLabelText('Lounge')).toBeInTheDocument();
    expect(screen.getByLabelText('Messaging')).toBeInTheDocument();
    expect(screen.queryByLabelText('Reactions')).not.toBeInTheDocument();
  });

  it('hides blocked area checkboxes for login ban', async () => {
    const user = userEvent.setup();

    render(<AdminUserRestrictionForm userId={7} />);

    await user.selectOptions(screen.getByLabelText('Kind'), 'login_ban');

    expect(screen.queryByLabelText('Forum')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Lounge')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Messaging')).not.toBeInTheDocument();
  });

  it('disables submit when posting ban has no blocked areas', async () => {
    const user = userEvent.setup();

    render(<AdminUserRestrictionForm userId={7} />);

    await user.click(screen.getByLabelText('Forum'));

    expect(
      screen.getByRole('button', { name: 'Create restriction' }),
    ).toBeDisabled();
  });

  it('submits selected values', async () => {
    const user = userEvent.setup();

    render(<AdminUserRestrictionForm userId={7} />);

    await user.click(screen.getByLabelText('Messaging'));
    await user.type(screen.getByLabelText('Reason'), 'Too much spam');
    await user.click(
      screen.getByRole('button', { name: 'Create restriction' }),
    );

    expect(createRestrictionMutateMock).toHaveBeenCalledWith(
      {
        userId: 7,
        kind: 'posting_ban',
        reason: 'Too much spam',
        duration: '1_day',
        blockedAreas: ['forum', 'messaging'],
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('clears reason and resets blocked areas after success', async () => {
    const user = userEvent.setup();
    createRestrictionMutateMock.mockImplementation(
      (
        _variables: unknown,
        options?: {
          onSuccess?: () => void;
        },
      ) => {
        options?.onSuccess?.();
      },
    );

    render(<AdminUserRestrictionForm userId={7} />);

    await user.click(screen.getByLabelText('Messaging'));
    await user.type(screen.getByLabelText('Reason'), 'Too much spam');
    await user.click(
      screen.getByRole('button', { name: 'Create restriction' }),
    );

    expect(screen.getByLabelText('Reason')).toHaveValue('');
    expect(screen.getByLabelText('Forum')).toBeChecked();
    expect(screen.getByLabelText('Messaging')).not.toBeChecked();
  });
});
