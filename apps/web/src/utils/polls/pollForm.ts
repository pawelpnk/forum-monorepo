import type { CreatePollParams } from '@forum/shared';

export type PollFormValue = {
  enabled: boolean;
  question: string;
  options: string[];
};

export const emptyPollFormValue: PollFormValue = {
  enabled: false,
  question: '',
  options: ['', ''],
};

export function pollParamsFromForm(
  value: PollFormValue,
): CreatePollParams | undefined {
  if (!value.enabled) return undefined;

  return {
    question: value.question,
    options: value.options,
  };
}

export function pollFormIsValid(value: PollFormValue) {
  if (!value.enabled) return true;

  const normalizedOptions = value.options.map((option) => option.trim());
  const uniqueOptions = new Set(
    normalizedOptions.map((option) => option.toLowerCase()),
  );

  return (
    value.question.trim().length > 0 &&
    normalizedOptions.length >= 2 &&
    normalizedOptions.every((option) => option.length > 0) &&
    uniqueOptions.size === normalizedOptions.length
  );
}
