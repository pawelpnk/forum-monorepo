import {
  fieldCardClass,
  labelClass,
  valueClass,
} from '../../styles/profile/ProfileField';

type Props = {
  label: string;
  value: string;
};

export function ProfileField({ label, value }: Props) {
  return (
    <div className={fieldCardClass}>
      <div className={labelClass}>{label}</div>
      <div className={valueClass}>{value}</div>
    </div>
  );
}
