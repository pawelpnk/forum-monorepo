import { useState, type ChangeEvent, type FormEvent } from 'react';
import type {
  PostingRestrictionArea,
  RestrictionDurationOption,
  RestrictionKind,
} from '@forum/shared';
import { useCreateUserRestriction } from '../../hooks/queries/admin/useCreateUserRestriction';
import {
  postingRestrictionAreaOptions,
  restrictionDurationOptions,
} from '../../utils/admin/restrictions';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import {
  cardClass,
  sectionTitleClass,
  formClass,
  fieldClass,
  labelClass,
  selectClass,
  textareaClass,
  checkboxGroupClass,
  checkboxLabelClass,
  checkboxClass,
  errorWrapperClass,
  actionsClass,
} from '../../styles/admin/AdminUserRestrictionForm';

type Props = {
  userId: number;
};

const RESTRICTION_KIND_INPUT_ID = 'restriction-kind';
const RESTRICTION_DURATION_INPUT_ID = 'restriction-duration';
const RESTRICTION_REASON_INPUT_ID = 'restriction-reason';
const CREATE_RESTRICTION_TITLE = 'Create restriction';
const KIND_LABEL = 'Kind';
const DURATION_LABEL = 'Duration';
const BLOCKED_AREAS_LABEL = 'Blocked areas';
const REASON_LABEL = 'Reason';
const LOGIN_BAN_LABEL = 'Login ban';
const POSTING_BAN_LABEL = 'Posting ban';
const CREATING_RESTRICTION_LABEL = 'Creating...';
const CREATE_RESTRICTION_LABEL = 'Create restriction';

export function AdminUserRestrictionForm({ userId }: Props) {
  const createRestriction = useCreateUserRestriction();
  const [kind, setKind] = useState<RestrictionKind>('posting_ban');
  const [duration, setDuration] = useState<RestrictionDurationOption>('1_day');
  const [reason, setReason] = useState('');
  const [blockedAreas, setBlockedAreas] = useState<PostingRestrictionArea[]>([
    'forum',
  ]);
  const isCreatingRestriction = createRestriction.isPending;
  const submitDisabled =
    isCreatingRestriction ||
    (kind === 'posting_ban' && blockedAreas.length === 0);
  const submitLabel = isCreatingRestriction
    ? CREATING_RESTRICTION_LABEL
    : CREATE_RESTRICTION_LABEL;

  function toggleArea(area: PostingRestrictionArea) {
    setBlockedAreas((areas) =>
      areas.includes(area)
        ? areas.filter((selectedArea) => selectedArea !== area)
        : [...areas, area],
    );
  }

  function changeKind(event: ChangeEvent<HTMLSelectElement>) {
    setKind(event.target.value as RestrictionKind);
  }

  function changeDuration(event: ChangeEvent<HTMLSelectElement>) {
    setDuration(event.target.value as RestrictionDurationOption);
  }

  function changeReason(event: ChangeEvent<HTMLTextAreaElement>) {
    setReason(event.target.value);
  }

  function submitRestriction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createRestriction.mutate(
      {
        userId,
        kind,
        reason,
        duration,
        blockedAreas: kind === 'posting_ban' ? blockedAreas : [],
      },
      {
        onSuccess: () => {
          setReason('');
          setBlockedAreas(['forum']);
        },
      },
    );
  }

  return (
    <Card className={cardClass}>
      <h2 className={sectionTitleClass}>{CREATE_RESTRICTION_TITLE}</h2>

      {createRestriction.error && (
        <div className={errorWrapperClass}>
          <ErrorState error={createRestriction.error} />
        </div>
      )}

      <form className={formClass} onSubmit={submitRestriction}>
        <div className={fieldClass}>
          <label htmlFor={RESTRICTION_KIND_INPUT_ID} className={labelClass}>
            {KIND_LABEL}
          </label>
          <select
            id={RESTRICTION_KIND_INPUT_ID}
            className={selectClass}
            value={kind}
            disabled={isCreatingRestriction}
            onChange={changeKind}
          >
            <option value="login_ban">{LOGIN_BAN_LABEL}</option>
            <option value="posting_ban">{POSTING_BAN_LABEL}</option>
          </select>
        </div>

        <div className={fieldClass}>
          <label htmlFor={RESTRICTION_DURATION_INPUT_ID} className={labelClass}>
            {DURATION_LABEL}
          </label>
          <select
            id={RESTRICTION_DURATION_INPUT_ID}
            className={selectClass}
            value={duration}
            disabled={isCreatingRestriction}
            onChange={changeDuration}
          >
            {restrictionDurationOptions.map((durationOption) => (
              <option key={durationOption.value} value={durationOption.value}>
                {durationOption.label}
              </option>
            ))}
          </select>
        </div>

        {kind === 'posting_ban' && (
          <fieldset className={fieldClass}>
            <legend className={labelClass}>{BLOCKED_AREAS_LABEL}</legend>
            <div className={checkboxGroupClass}>
              {postingRestrictionAreaOptions.map((area) => (
                <label key={area.value} className={checkboxLabelClass}>
                  <input
                    type="checkbox"
                    className={checkboxClass}
                    checked={blockedAreas.includes(area.value)}
                    disabled={isCreatingRestriction}
                    onChange={() => toggleArea(area.value)}
                  />
                  {area.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className={fieldClass}>
          <label htmlFor={RESTRICTION_REASON_INPUT_ID} className={labelClass}>
            {REASON_LABEL}
          </label>
          <textarea
            id={RESTRICTION_REASON_INPUT_ID}
            className={textareaClass}
            value={reason}
            disabled={isCreatingRestriction}
            onChange={changeReason}
          />
        </div>

        <div className={actionsClass}>
          <Button type="submit" disabled={submitDisabled}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
