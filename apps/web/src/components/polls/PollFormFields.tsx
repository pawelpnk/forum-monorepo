import { useId, type ChangeEvent } from 'react';
import type { PollDuration } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import type { PollFormValue } from '../../utils/polls/pollForm';
import {
  wrapperClass,
  headerClass,
  titleClass,
  fieldsClass,
  fieldClass,
  labelClass,
  selectClass,
  optionRowClass,
  hintClass,
  optionControlsClass,
} from '../../styles/polls/PollFormFields';

type Props = {
  value: PollFormValue;
  disabled?: boolean;
  onChange: (value: PollFormValue) => void;
};

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 8;
const POLL_DURATION_OPTIONS = [
  { value: '1h', label: '1 hour' },
  { value: '3h', label: '3 hours' },
  { value: '6h', label: '6 hours' },
  { value: '12h', label: '12 hours' },
  { value: '24h', label: '24 hours' },
  { value: '3d', label: '3 days' },
  { value: '7d', label: '7 days' },
] satisfies Array<{ value: PollDuration; label: string }>;

const POLL_HINT = 'Single-choice poll, 2-8 options.';
const POLL_TITLE = 'Poll';
const POLL_QUESTION_PLACEHOLDER = 'Poll question';
const POLL_QUESTION_ARIA_LABEL = 'Poll question';
const DURATION_LABEL = 'Duration';
const VOTE_LOCK_HINT = 'Votes cannot be changed after submission.';
const REMOVE_POLL_LABEL = 'Remove poll';
const ADD_POLL_LABEL = 'Add poll';
const REMOVE_OPTION_LABEL = 'Remove';
const ADD_OPTION_LABEL = 'Add option';

export function PollFormFields({ value, disabled = false, onChange }: Props) {
  const durationSelectId = useId();
  const optionCount = value.options.length;
  const canRemoveOption = optionCount > MIN_OPTIONS;
  const canAddOption = optionCount < MAX_OPTIONS;
  const removeOptionDisabled = disabled || !canRemoveOption;
  const addOptionDisabled = disabled || !canAddOption;
  const togglePollLabel = value.enabled ? REMOVE_POLL_LABEL : ADD_POLL_LABEL;

  function update(nextValue: Partial<PollFormValue>) {
    onChange({ ...value, ...nextValue });
  }

  function togglePollEnabled() {
    update({ enabled: !value.enabled });
  }

  function updateQuestion(event: ChangeEvent<HTMLInputElement>) {
    update({ question: event.target.value });
  }

  function updateDuration(event: ChangeEvent<HTMLSelectElement>) {
    update({ duration: event.target.value as PollDuration });
  }

  function updateOption(index: number, option: string) {
    update({
      options: value.options.map((currentOption, currentIndex) =>
        currentIndex === index ? option : currentOption,
      ),
    });
  }

  function addOption() {
    if (!canAddOption) return;

    update({ options: [...value.options, ''] });
  }

  function removeOption(index: number) {
    if (!canRemoveOption) return;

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
          <div className={titleClass}>{POLL_TITLE}</div>
          <p className={hintClass}>{POLL_HINT}</p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={disabled}
          onClick={togglePollEnabled}
        >
          {togglePollLabel}
        </Button>
      </div>

      {value.enabled && (
        <div className={fieldsClass}>
          <Input
            value={value.question}
            disabled={disabled}
            placeholder={POLL_QUESTION_PLACEHOLDER}
            aria-label={POLL_QUESTION_ARIA_LABEL}
            onChange={updateQuestion}
          />

          <div className={fieldClass}>
            <label htmlFor={durationSelectId} className={labelClass}>
              {DURATION_LABEL}
            </label>
            <select
              id={durationSelectId}
              className={selectClass}
              value={value.duration}
              disabled={disabled}
              onChange={updateDuration}
            >
              {POLL_DURATION_OPTIONS.map((durationOption) => (
                <option key={durationOption.value} value={durationOption.value}>
                  {durationOption.label}
                </option>
              ))}
            </select>
          </div>

          {value.options.map((option, index) => {
            const optionNumber = index + 1;
            const optionPlaceholder = `Option ${optionNumber}`;
            const optionAriaLabel = `Poll option ${optionNumber}`;

            function updateCurrentOption(event: ChangeEvent<HTMLInputElement>) {
              updateOption(index, event.target.value);
            }

            function removeCurrentOption() {
              removeOption(index);
            }

            return (
              <div key={index} className={optionRowClass}>
                <Input
                  value={option}
                  disabled={disabled}
                  placeholder={optionPlaceholder}
                  aria-label={optionAriaLabel}
                  onChange={updateCurrentOption}
                />

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={removeOptionDisabled}
                  onClick={removeCurrentOption}
                >
                  {REMOVE_OPTION_LABEL}
                </Button>
              </div>
            );
          })}

          <div className={optionControlsClass}>
            <p className={hintClass}>{VOTE_LOCK_HINT}</p>
            <Button
              variant="secondary"
              size="sm"
              disabled={addOptionDisabled}
              onClick={addOption}
            >
              {ADD_OPTION_LABEL}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
