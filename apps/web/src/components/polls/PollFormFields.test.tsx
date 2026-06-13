import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PollFormFields } from './PollFormFields';
import {
  emptyPollFormValue,
  pollFormIsValid,
  pollParamsFromForm,
  type PollFormValue,
} from '../../utils/polls/pollForm';

describe('PollFormFields', () => {
  it('toggles poll fields on and off', async () => {
    const user = userEvent.setup();

    render(<PollFormHarness />);

    expect(
      screen.queryByRole('textbox', { name: 'Poll question' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add poll' }));

    expect(
      screen.getByRole('textbox', { name: 'Poll question' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove poll' }));

    expect(
      screen.queryByRole('textbox', { name: 'Poll question' }),
    ).not.toBeInTheDocument();
  });

  it('adds and removes options', async () => {
    const user = userEvent.setup();

    render(<PollFormHarness />);

    await user.click(screen.getByRole('button', { name: 'Add poll' }));
    await user.click(screen.getByRole('button', { name: 'Add option' }));

    expect(
      screen.getByRole('textbox', { name: 'Poll option 3' }),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Remove' })[2]);

    expect(
      screen.queryByRole('textbox', { name: 'Poll option 3' }),
    ).not.toBeInTheDocument();
  });

  it('prevents more than eight options', async () => {
    const user = userEvent.setup();

    render(<PollFormHarness />);

    await user.click(screen.getByRole('button', { name: 'Add poll' }));

    for (let index = 0; index < 6; index += 1) {
      await user.click(screen.getByRole('button', { name: 'Add option' }));
    }

    expect(screen.getByRole('button', { name: 'Add option' })).toBeDisabled();
  });

  it('renders and updates the duration selector', async () => {
    const user = userEvent.setup();

    render(<PollFormHarness />);

    await user.click(screen.getByRole('button', { name: 'Add poll' }));

    expect(screen.getByLabelText('Duration')).toHaveValue('24h');
    expect(screen.getByRole('option', { name: '1 hour' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '3 hours' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '6 hours' })).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: '12 hours' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: '24 hours' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '3 days' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '7 days' })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Duration'), '3d');

    expect(screen.getByLabelText('Duration')).toHaveValue('3d');
  });

  it('returns poll params only when enabled', () => {
    const disabledPoll = emptyPollFormValue;
    const enabledPoll: PollFormValue = {
      enabled: true,
      question: 'Question?',
      options: ['One', 'Two'],
      duration: '3h',
    };

    expect(pollParamsFromForm(disabledPoll)).toBeUndefined();
    expect(pollParamsFromForm(enabledPoll)).toEqual({
      question: 'Question?',
      options: ['One', 'Two'],
      duration: '3h',
    });
  });

  it('validates question, options, and duplicate options', () => {
    expect(
      pollFormIsValid({
        enabled: true,
        question: 'Question?',
        options: ['One', 'Two'],
        duration: '24h',
      }),
    ).toBe(true);
    expect(
      pollFormIsValid({
        enabled: true,
        question: '',
        options: ['One', 'Two'],
        duration: '24h',
      }),
    ).toBe(false);
    expect(
      pollFormIsValid({
        enabled: true,
        question: 'Question?',
        options: ['One', ' one '],
        duration: '24h',
      }),
    ).toBe(false);
  });
});

function PollFormHarness() {
  const [value, setValue] = useState<PollFormValue>(emptyPollFormValue);

  return <PollFormFields value={value} onChange={setValue} />;
}
