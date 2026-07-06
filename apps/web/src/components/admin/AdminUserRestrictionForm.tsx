import { useState, type FormEvent } from 'react';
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

export function AdminUserRestrictionForm({ userId }: Props) {
  const createRestriction = useCreateUserRestriction();
  const [kind, setKind] = useState<RestrictionKind>('posting_ban');
  const [duration, setDuration] = useState<RestrictionDurationOption>('1_day');
  const [reason, setReason] = useState('');
  const [blockedAreas, setBlockedAreas] = useState<PostingRestrictionArea[]>([
    'forum',
  ]);
  const submitDisabled =
    createRestriction.isPending ||
    (kind === 'posting_ban' && blockedAreas.length === 0);

  function toggleArea(area: PostingRestrictionArea) {
    setBlockedAreas((areas) =>
      areas.includes(area)
        ? areas.filter((selectedArea) => selectedArea !== area)
        : [...areas, area],
    );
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
      <h2 className={sectionTitleClass}>Create restriction</h2>

      {createRestriction.error && (
        <div className={errorWrapperClass}>
          <ErrorState error={createRestriction.error} />
        </div>
      )}

      <form className={formClass} onSubmit={submitRestriction}>
        <div className={fieldClass}>
          <label htmlFor="restriction-kind" className={labelClass}>
            Kind
          </label>
          <select
            id="restriction-kind"
            className={selectClass}
            value={kind}
            disabled={createRestriction.isPending}
            onChange={(event) => setKind(event.target.value as RestrictionKind)}
          >
            <option value="login_ban">Login ban</option>
            <option value="posting_ban">Posting ban</option>
          </select>
        </div>

        <div className={fieldClass}>
          <label htmlFor="restriction-duration" className={labelClass}>
            Duration
          </label>
          <select
            id="restriction-duration"
            className={selectClass}
            value={duration}
            disabled={createRestriction.isPending}
            onChange={(event) =>
              setDuration(event.target.value as RestrictionDurationOption)
            }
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
            <legend className={labelClass}>Blocked areas</legend>
            <div className={checkboxGroupClass}>
              {postingRestrictionAreaOptions.map((area) => (
                <label key={area.value} className={checkboxLabelClass}>
                  <input
                    type="checkbox"
                    className={checkboxClass}
                    checked={blockedAreas.includes(area.value)}
                    disabled={createRestriction.isPending}
                    onChange={() => toggleArea(area.value)}
                  />
                  {area.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className={fieldClass}>
          <label htmlFor="restriction-reason" className={labelClass}>
            Reason
          </label>
          <textarea
            id="restriction-reason"
            className={textareaClass}
            value={reason}
            disabled={createRestriction.isPending}
            onChange={(event) => setReason(event.target.value)}
          />
        </div>

        <div className={actionsClass}>
          <Button type="submit" disabled={submitDisabled}>
            {createRestriction.isPending ? 'Creating...' : 'Create restriction'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
