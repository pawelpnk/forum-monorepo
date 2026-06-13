import { useId } from 'react';
import type { PollDuration } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import type { PollFormValue } from '../../utils/polls/pollForm';

type Props = {
  value: PollFormValue;
  disabled?: boolean;
  onChange: (value: PollFormValue) => void;
};

const wrapperClass =
  'rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950';
const headerClass = 'flex items-center justify-between gap-3';
const titleClass = 'text-sm font-medium text-zinc-900 dark:text-zinc-100';
const fieldsClass = 'mt-4 space-y-3';
const fieldClass = 'space-y-1.5';
const labelClass = 'block text-xs font-medium text-zinc-600 dark:text-zinc-400';
const selectClass = `block w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none 
  transition focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-600 disabled:cursor-not-allowed disabled:opacity-60`;
const optionRowClass = 'flex items-center gap-2';
const hintClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const optionControlsClass = 'flex items-center justify-between gap-3';

const minOptions = 2;
const maxOptions = 8;
const pollDurationOptions = [
  { value: '1h', label: '1 hour' },
  { value: '3h', label: '3 hours' },
  { value: '6h', label: '6 hours' },
  { value: '12h', label: '12 hours' },
  { value: '24h', label: '24 hours' },
  { value: '3d', label: '3 days' },
  { value: '7d', label: '7 days' },
] satisfies Array<{ value: PollDuration; label: string }>;

export function PollFormFields({ value, disabled = false, onChange }: Props) {
  const durationSelectId = useId();

  function update(nextValue: Partial<PollFormValue>) {
    onChange({ ...value, ...nextValue });
  }

  function updateOption(index: number, option: string) {
    update({
      options: value.options.map((currentOption, currentIndex) =>
        currentIndex === index ? option : currentOption,
      ),
    });
  }

  function addOption() {
    if (value.options.length >= maxOptions) return;

    update({ options: [...value.options, ''] });
  }

  function removeOption(index: number) {
    if (value.options.length <= minOptions) return;

    update({
      options: value.options.filter(
        (_option, currentIndex) => currentIndex !== index,
      ),
    });
  }

  return (
    <div className={wrapperClass}>
      <div className={headerClass}>
        <div>
          <div className={titleClass}>Poll</div>
          <p className={hintClass}>Single-choice poll, 2-8 options.</p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={disabled}
          onClick={() => update({ enabled: !value.enabled })}
        >
          {value.enabled ? 'Remove poll' : 'Add poll'}
        </Button>
      </div>

      {value.enabled && (
        <div className={fieldsClass}>
          <Input
            value={value.question}
            disabled={disabled}
            placeholder="Poll question"
            aria-label="Poll question"
            onChange={(event) => update({ question: event.target.value })}
          />

          <div className={fieldClass}>
            <label htmlFor={durationSelectId} className={labelClass}>
              Duration
            </label>
            <select
              id={durationSelectId}
              className={selectClass}
              value={value.duration}
              disabled={disabled}
              onChange={(event) =>
                update({ duration: event.target.value as PollDuration })
              }
            >
              {pollDurationOptions.map((durationOption) => (
                <option key={durationOption.value} value={durationOption.value}>
                  {durationOption.label}
                </option>
              ))}
            </select>
          </div>

          {value.options.map((option, index) => (
            <div key={index} className={optionRowClass}>
              <Input
                value={option}
                disabled={disabled}
                placeholder={`Option ${index + 1}`}
                aria-label={`Poll option ${index + 1}`}
                onChange={(event) => updateOption(index, event.target.value)}
              />

              <Button
                variant="secondary"
                size="sm"
                disabled={disabled || value.options.length <= minOptions}
                onClick={() => removeOption(index)}
              >
                Remove
              </Button>
            </div>
          ))}

          <div className={optionControlsClass}>
            <p className={hintClass}>
              Votes cannot be changed after submission.
            </p>
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled || value.options.length >= maxOptions}
              onClick={addOption}
            >
              Add option
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
