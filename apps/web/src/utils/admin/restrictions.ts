import type {
  PostingRestrictionArea,
  RestrictionDurationOption,
} from '@forum/shared';

export const restrictionDurationOptions: Array<{
  value: RestrictionDurationOption;
  label: string;
}> = [
  { value: '1_hour', label: '1 hour' },
  { value: '12_hours', label: '12 hours' },
  { value: '1_day', label: '1 day' },
  { value: '2_days', label: '2 days' },
  { value: '3_days', label: '3 days' },
  { value: '5_days', label: '5 days' },
  { value: '10_days', label: '10 days' },
  { value: '30_days', label: '30 days' },
  { value: '90_days', label: '90 days' },
  { value: '180_days', label: '180 days' },
  { value: '1_year', label: '1 year' },
  { value: '5_years', label: '5 years' },
  { value: 'permanent', label: 'Permanent' },
];

export const postingRestrictionAreaOptions: Array<{
  value: PostingRestrictionArea;
  label: string;
}> = [
  { value: 'forum', label: 'Forum' },
  { value: 'lounge', label: 'Lounge' },
  { value: 'messaging', label: 'Messaging' },
];
